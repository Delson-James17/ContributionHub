import { supabase } from "../supabase/supabaseClient";

export class DashboardRepository {

  async getTotalContributions() {
    const { data } = await supabase
      .from("contributions")
      .select("amount")
      .eq("status", "approved");

    return data?.reduce((a, b) => a + b.amount, 0) || 0;
  }

  async getContributorRanking() {
    const { data } = await supabase.rpc("top_contributors");
    return data || [];
  }

  async getMonthlySummary() {
    const { data } = await supabase.rpc("monthly_contribution_summary");
    return data || [];
  }

 async getProjectStatusSummary() {
  const { data } = await supabase.rpc("project_summary");

  if (!data || data.length === 0) return {
    total_projects: 0,
    active_projects: 0,
    completed_projects: 0
  };

  return data[0];
}


  async getPendingApprovals() {
    const { data } = await supabase
      .from("contributions")
      .select("*")
      .eq("status", "pending");

    return data || [];
  }
async getPendingApprovalsCount() {
  const { count, error } = await supabase
    .from("contributions")
    .select("id", { count: "exact" })  // tells Supabase: count rows
    .eq("status", "pending");

  if (error) throw error;
  return count ?? 0;
}

  async getMyTotalContribution(userId: number) {
    const { data } = await supabase
      .from("contributions")
      .select("amount")
      .eq("user_id", userId)
      .eq("status", "approved");

    return data?.reduce((a, b) => a + b.amount, 0) || 0;
  }

  async getMyMonthlySummary(userId: number) {
    const { data } = await supabase.rpc("my_monthly_summary", { p_user_id: userId });
    return data || [];
  }

  async getMyPendingPayments(userId: number) {
    const { data } = await supabase
      .from("contributions")
      .select("*")
      .eq("user_id", userId)
      .eq("status", "pending");

    return data || [];
  }

  async getMyApprovedPayments(userId: number) {
    const { data } = await supabase
      .from("contributions")
      .select("*")
      .eq("user_id", userId)
      .eq("status", "approved");

    return data || [];
  }
async getWalletBalance(userId: number) {
  const { data } = await supabase
    .from("users")
    .select("balance")
    .eq("id", userId)
    .single();

  return data?.balance || 0;
}

  async getMyProjectStatuses(userId: number) {
    const { data } = await supabase
      .from("project_approvals")
      .select("*, projects(*)")
      .eq("user_id", userId);

    return data || [];
  }
}
