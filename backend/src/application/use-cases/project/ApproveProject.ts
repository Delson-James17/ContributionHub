import { ProjectRepository } from "../../../infrastructure/repositories/ProjectRepository";
import { ProjectApprovalRepositoryImpl } from "../../../infrastructure/repositories/ProjectApprovalRepositoryImpl";
import { ProjectEventRepositoryImpl } from "../../../infrastructure/repositories/ProjectEventRepositoryImpl";
import { ContributionRepositoryImpl } from "../../../infrastructure/repositories/ContributionRepositoryImpl";

export class ApproveProject {
  constructor(
    private projectRepo: ProjectRepository,
    private approvalRepo: ProjectApprovalRepositoryImpl,
    private contributionRepo: ContributionRepositoryImpl,
    private eventRepo: ProjectEventRepositoryImpl
  ) {}

  async execute(projectId: number, userId: number, decision: string) {
    const project = await this.projectRepo.findById(projectId);
    if (!project) throw new Error("Project not found");

    // -------------------------------------
    // 1️⃣ Save approval vote
    // -------------------------------------
    await this.approvalRepo.updateStatus(projectId, userId, decision);

    await this.eventRepo.log({
      project_id: projectId,
      type: decision === "approved" ? "approved" : "rejected",
      message: `Contributor ${userId} voted: ${decision}`,
      created_by: userId
    });

    // -------------------------------------
    // 2️⃣ Reject → exit early
    // -------------------------------------
    if (decision === "rejected") {
      return { message: "You rejected the project", started: false };
    }

    // -------------------------------------
    // 3️⃣ Check if all contributors approved
    // -------------------------------------
    const full = await this.approvalRepo.allApproved(projectId);

    if (!full) {
      return { message: "Approval recorded", started: false };
    }

    // -------------------------------------
    // 4️⃣ Get all contributor IDs for this project
    // -------------------------------------
    const contributorIds = await this.approvalRepo.getContributorIds(projectId);
    if (contributorIds.length === 0) {
      throw new Error("No contributors found for this project");
    }

    // -------------------------------------
    // 5️⃣ Compute total contributions (per-user + global)
    // -------------------------------------
    const { total, perUser } =
      await this.contributionRepo.getTotalContribution(contributorIds);

    if (total < project.budget_amount) {
      throw new Error("Insufficient total contributions from contributors");
    }

    // -------------------------------------
    // 6️⃣ Deduct proportionally per contributor
    // -------------------------------------
    await this.contributionRepo.deductProportionally(
      perUser,
      project.budget_amount
    );

    // -------------------------------------
    // 7️⃣ Update project status → active
    // -------------------------------------
    await this.projectRepo.update(projectId, { status: "active" });

    await this.eventRepo.log({
      project_id: projectId,
      type: "approved",
      message: "All contributors approved — budget deducted proportionally. Project started.",
      created_by: userId
    });

    return { message: "Project started", started: true };
  }
}
