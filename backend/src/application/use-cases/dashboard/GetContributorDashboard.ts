import { DashboardRepository } from "../../../infrastructure/repositories/DashboardRepository";

export class GetContributorDashboard {
  constructor(private dashRepo: DashboardRepository) {}

  async execute(userId: number) {
    const myTotal = await this.dashRepo.getMyTotalContribution(userId);
    const globalTotal = await this.dashRepo.getTotalContributions();
    const ranking = await this.dashRepo.getContributorRanking();
    const pending = (await this.dashRepo.getMyPendingPayments(userId)).length;
    const approved = (await this.dashRepo.getMyApprovedPayments(userId)).length;

    const myProjects = await this.dashRepo.getMyProjectStatuses(userId);

    return {
      my_total_contribution: myTotal,
      global_total_contribution: globalTotal,
      ranking,
      pending_approvals: pending,
      approved_projects: approved,
      wallet_balance: myTotal, // you can replace with actual wallet logic
      monthly_summary: await this.dashRepo.getMyMonthlySummary(userId),
    };
  }
}
