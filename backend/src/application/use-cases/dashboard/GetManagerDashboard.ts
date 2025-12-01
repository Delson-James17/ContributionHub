import { DashboardRepository } from "../../../infrastructure/repositories/DashboardRepository";

export class GetManagerDashboard {
  constructor(private dashRepo: DashboardRepository) {}

  async execute() {
    return {
      total_contributions: await this.dashRepo.getTotalContributions(),
      contributor_ranking: await this.dashRepo.getContributorRanking(),
      monthly_summary: await this.dashRepo.getMonthlySummary(),
      project_summary: await this.dashRepo.getProjectStatusSummary(),
      pending_approvals: await this.dashRepo.getPendingApprovals(),
    };
  }
}
