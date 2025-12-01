import { supabase } from "../supabase/supabaseClient";
import { ProjectApproval } from "../../domain/entities/ProjectApproval";

export class ProjectApprovalRepositoryImpl {

  async createMany(rows: any[]) {
    const { error } = await supabase.from("project_approvals").insert(rows);
    if (error) throw error;
  }

  async updateStatus(projectId: number, userId: number, status: string) {
    const now = new Date().toISOString();

    const { error } = await supabase
      .from("project_approvals")
      .update({
        status,
        approved_at: status === "approved" ? now : null,
        rejected_at: status === "rejected" ? now : null,
      })
      .eq("project_id", projectId)
      .eq("user_id", userId);

    if (error) throw error;
  }

  async allApproved(projectId: number): Promise<boolean> {
    const { data, error } = await supabase
      .from("project_approvals")
      .select("status")
      .eq("project_id", projectId);

    if (error) throw error;

    return data?.every((r) => r.status === "approved") ?? false;
  }

  async allDoneVotes(projectId: number): Promise<boolean> {
    const { data, error } = await supabase
      .from("project_done_votes")
      .select("decision")
      .eq("project_id", projectId);

    if (error) throw error;

    return data?.every((v) => v.decision === "done") ?? false;
  }

  async anyNotDoneVote(projectId: number): Promise<boolean> {
    const { data, error } = await supabase
      .from("project_done_votes")
      .select("decision")
      .eq("project_id", projectId);

    if (error) throw error;

    return data?.some((v) => v.decision === "not_done") ?? false;
  }

  /**
   * NEW METHOD: Get all contributor IDs for proportional deduction
   */
  async getContributorIds(projectId: number): Promise<number[]> {
    const { data, error } = await supabase
      .from("project_approvals")
      .select("user_id")
      .eq("project_id", projectId);

    if (error) throw error;

    return data.map((row) => row.user_id);
  }
}
