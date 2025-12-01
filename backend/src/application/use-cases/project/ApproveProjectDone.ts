import { ProjectRepository } from "../../../infrastructure/repositories/ProjectRepository";
import { ProjectApprovalRepositoryImpl } from "../../../infrastructure/repositories/ProjectApprovalRepositoryImpl";
import { ProjectEventRepositoryImpl } from "../../../infrastructure/repositories/ProjectEventRepositoryImpl";
import { supabase } from "../../../infrastructure/supabase/supabaseClient";

export class ApproveProjectDone {
  constructor(
    private projectRepo: ProjectRepository,
    private approvalRepo: ProjectApprovalRepositoryImpl,
    private eventRepo: ProjectEventRepositoryImpl
  ) {}

  async execute(projectId: number, userId: number, decision: "done" | "not_done") {

    // ----------------------------------------------------
    // 1. Prevent duplicate vote (overwrite instead of error)
    // ----------------------------------------------------
    const existing = await supabase
      .from("project_done_votes")
      .select("id")
      .eq("project_id", projectId)
      .eq("user_id", userId)
      .maybeSingle();

    if (existing.data) {
      await supabase
        .from("project_done_votes")
        .update({ decision })
        .eq("id", existing.data.id);
    } else {
      await supabase.from("project_done_votes").insert({
        project_id: projectId,
        user_id: userId,
        decision
      });
    }

    // ----------------------------------------------------
    // 2. Log event
    // ----------------------------------------------------
    await this.eventRepo.log({
      project_id: projectId,
      type: "done_vote",
      message: `Contributor ${userId} voted: ${decision}`,
      created_by: userId
    });

    // ----------------------------------------------------
    // 3. If ANYONE votes NOT DONE → project stays ACTIVE
    // ----------------------------------------------------
    const someoneNotDone = await this.approvalRepo.anyNotDoneVote(projectId);

    if (someoneNotDone) {
      await this.projectRepo.update(projectId, { status: "active" });

      await this.eventRepo.log({
        project_id: projectId,
        type: "active",
        message: "A contributor voted NOT DONE → project continues.",
        created_by: userId
      });

      return { message: "Project continues", done: false };
    }

    // ----------------------------------------------------
    // 4. Check if ALL contributors voted DONE
    // ----------------------------------------------------
    const allDone = await this.approvalRepo.allDoneVotes(projectId);

    if (allDone) {
      await this.projectRepo.update(projectId, { status: "completed" });

      await this.eventRepo.log({
        project_id: projectId,
        type: "completed",
        message: "All contributors voted DONE → project completed.",
        created_by: userId
      });

      return { message: "Project completed", done: true };
    }

    // ----------------------------------------------------
    // 5. Otherwise, waiting for more votes
    // ----------------------------------------------------
    return { message: "Vote recorded", done: false };
  }
}
