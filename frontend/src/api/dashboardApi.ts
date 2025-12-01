import { api } from "./axiosClient";

export interface ContributorDashboardData {
  my_total_contribution: number;
  global_total_contribution: number;
  ranking: { name: string; total: number }[];
  pending_approvals: number;
  approved_projects: number;
  wallet_balance: number;
  monthly_summary: MonthlyContributionRow[];
}
export interface MonthlyContributionRow {
  month: string;
  total_amount: number;
}

export interface ManagerDashboardData {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  pendingApprovals: number;
  totalContributions: number;
}

export const dashboardApi = {
  getManagerStats() {
    return api.get("/dashboard/manager");
  },
  getContributorStats() {
    return api.get("/dashboard/me");
  },
  getMonthlyContributions(year?: number) {
  return api.get("/dashboard/contributions-monthly", {
    params: { year }
  });
}

};
