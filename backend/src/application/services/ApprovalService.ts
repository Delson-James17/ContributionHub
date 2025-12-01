import { supabase } from "../../infrastructure/supabase/supabaseClient";
import { ProjectService } from "./ProjectService";

export class ApprovalService {
  /** Contributor approves a project */
  static async approveProject(userId: number, projectId: number) {
    // Update contributor's approval
    const { error: approvalError } = await supabase
      .from("project_approvals")
      .update({
        status: "approved",
        approved_at: new Date().toISOString(),
      })
      .eq("project_id", projectId)
      .eq("user_id", userId);

    if (approvalError) {
      console.error("approveProject error:", approvalError);
      throw new Error("Failed to approve project");
    }

    // Add timeline entry
    await ProjectService.addTimelineEvent({
      projectId,
      title: "Approval",
      description: `A contributor approved this project.`,
      eventType: "approved",
      createdBy: userId, // now integer
      percentage: null,
    });

    // Fetch all approvals
    const { data: approvals, error: approvalsError } = await supabase
      .from("project_approvals")
      .select("status")
      .eq("project_id", projectId);

    if (approvalsError || !approvals) {
      console.error("approvals fetch error:", approvalsError);
      throw new Error("Failed to check approvals");
    }

    const allApproved = approvals.every((a) => a.status === "approved");

    if (!allApproved) return { started: false };

    // All approved → start project
    await ApprovalService.startProjectAndDeduct(projectId);

    return { started: true };
  }

  /** Runs when ALL contributors approve the project */
  private static async startProjectAndDeduct(projectId: number) {
    // Load project
    const { data: project, error: projectError } = await supabase
      .from("projects")
      .select("*")
      .eq("id", projectId)
      .single();

    if (projectError || !project) {
      console.error("startProject load error:", projectError);
      throw new Error("Project not found");
    }

    // Get list of contributors who approved
    const { data: approvals, error: approvalsError } = await supabase
      .from("project_approvals")
      .select("user_id, status")
      .eq("project_id", projectId)
      .eq("status", "approved");

    if (approvalsError || !approvals || approvals.length === 0) {
      console.error("startProject approvals error:", approvalsError);
      throw new Error("No contributors to charge");
    }

    const contributorIds: number[] = approvals.map((a) => a.user_id);
    const perContributor = Number(project.budget) / contributorIds.length;

    // Load contributor balances
    const { data: balances, error: balanceError } = await supabase
      .from("contributors_balance")
      .select("id, user_id, balance")
      .in("user_id", contributorIds);

    if (balanceError || !balances) {
      console.error("startProject balances error:", balanceError);
      throw new Error("Failed to load balances");
    }

    // Prepare balance updates + history rows
    const updatedBalances: any[] = [];
    const historyRows: any[] = [];

    contributorIds.forEach((userId) => {
      const balRow = balances.find((b: any) => b.user_id === userId);
      const oldBalance = Number(balRow?.balance ?? 0);
      const newBalance = oldBalance - perContributor;

      if (balRow) {
        updatedBalances.push({ id: balRow.id, balance: newBalance });
      }

      historyRows.push({
        user_id: userId,
        project_id: projectId,
        amount: perContributor,
        action: "deduct",
      });
    });

    // Mark project as ongoing
    const now = new Date().toISOString();
    await supabase
      .from("projects")
      .update({ status: "ongoing", start_date: now })
      .eq("id", projectId);

    // Add "Project started" timeline event
    await ProjectService.addTimelineEvent({
      projectId,
      title: "Project started",
      description: `All contributors approved. Project started and contributions deducted.`,
      eventType: "started",
      createdBy: project.created_by, // integer
      percentage: 0,
    });

    // Update contributor balances
    if (updatedBalances.length > 0) {
      const { error: balanceUpdateError } = await supabase
        .from("contributors_balance")
        .upsert(updatedBalances, { onConflict: "id" });

      if (balanceUpdateError) {
        console.error("balance update error:", balanceUpdateError);
      }
    }

    // Insert contribution history
    if (historyRows.length > 0) {
      const { error: historyError } = await supabase
        .from("contribution_history")
        .insert(historyRows);

      if (historyError) {
        console.error("contribution history error:", historyError);
      }
    }

    // Notify contributors and manager
    const { data: manager } = await supabase
      .from("users")
      .select("id")
      .eq("id", project.created_by)
      .single();

    const notifications = [
      ...contributorIds.map((userId) => ({
        user_id: userId,
        title: "Project started",
        message: `Project "${project.title}" has started. Your contribution has been deducted.`,
        is_read: false,
      })),
      manager && {
        user_id: manager.id,
        title: "Project started",
        message: `All contributors approved and project "${project.title}" is now ongoing.`,
        is_read: false,
      },
    ].filter(Boolean);

    const { error: notifErr } = await supabase
      .from("notifications")
      .insert(notifications);

    if (notifErr) {
      console.error("startProject notifications error:", notifErr);
    }
  }
}
