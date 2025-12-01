import { supabase } from "../supabase/supabaseClient";
import { Contribution } from "../../domain/entities/Contribution";
import { ContributionRepository } from "./ContributionRepository";

export class ContributionRepositoryImpl implements ContributionRepository {

  // -----------------------------------------------------
  // BASIC CRUD
  // -----------------------------------------------------
  async create(contribution: Partial<Contribution>): Promise<Contribution> {
    const { data, error } = await supabase
      .from("contributions")
      .insert(contribution)
      .select("*")
      .single();

    if (error) throw error;
    return data;
  }

  async findById(id: number): Promise<Contribution | null> {
    const { data, error } = await supabase
      .from("contributions")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;
    return data;
  }

  async listByUser(userId: number): Promise<Contribution[]> {
    const { data, error } = await supabase
      .from("contributions")
      .select("*")
      .eq("user_id", userId)
      .order("date_paid", { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async listByProject(projectId: number): Promise<Contribution[]> {
    const { data, error } = await supabase
      .from("contributions")
      .select("*")
      .eq("project_id", projectId)
      .order("date_paid", { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async updateStatus(
    id: number,
    status: "approved" | "rejected",
    reviewedBy: number,
    reviewedByName: string
  ): Promise<Contribution> {

    const now = new Date().toISOString();

    const { data, error } = await supabase
      .from("contributions")
      .update({
        status,
        reviewed_by: reviewedBy,
        reviewed_by_name: reviewedByName,
        reviewed_at: now,
      })
      .eq("id", id)
      .select("*")
      .single();

    if (error) throw new Error(error.message);
    return data;
  }

  async listByStatus(status: "pending" | "approved" | "rejected") {
    const { data, error } = await supabase
      .from("contributions")
      .select("*")
      .eq("status", status)
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);
    return data || [];
  }

  // -----------------------------------------------------
  // MONTHLY SUMMARY
  // -----------------------------------------------------
  async getMonthlySummary(year: number): Promise<any[]> {
    const { data, error } = await supabase
      .from("contributions")
      .select("amount, date_paid")
      .gte("date_paid", `${year}-01-01`)
      .lte("date_paid", `${year}-12-31`);

    if (error) throw new Error(error.message);

    const summary: Record<string, number> = {};

    for (const item of data) {
      const month = item.date_paid.slice(0, 7);
      summary[month] = (summary[month] ?? 0) + item.amount;
    }

    return Object.entries(summary).map(([month, total_amount]) => ({
      month,
      total_amount,
    }));
  }

  // -----------------------------------------------------
  // OLD GLOBAL DEDUCTION (DEPRECATED)
  // -----------------------------------------------------
  async deductGlobal(amount: number): Promise<{ success: boolean }> {
    const { error } = await supabase.rpc("deduct_global_pool", {
      amount_to_deduct: amount,
    });

    if (error) throw error;
    return { success: true };
  }

  // -----------------------------------------------------
  // NEW LOGIC — PER USER CONTRIBUTION SYSTEM
  // -----------------------------------------------------

  /**
   * Fetch all active user IDs
   */
  async getAllUserIds(): Promise<number[]> {
    const { data, error } = await supabase
      .from("users")
      .select("id");

    if (error) throw error;
    return data.map((u) => u.id);
  }

  /**
   * Compute total approved contributions per user
   */
  async getUserTotals(userIds: number[]): Promise<Record<number, number>> {
    const { data, error } = await supabase
      .from("contributions")
      .select("user_id, amount")
      .in("user_id", userIds)
      .eq("status", "approved");

    if (error) throw error;

    const totals: Record<number, number> = {};

    data.forEach((row) => {
      totals[row.user_id] = (totals[row.user_id] ?? 0) + Number(row.amount);
    });

    return totals;
  }

  /**
   * Compute global total (sum of all approved contributions)
   */
  async getTotalContribution(userIds: number[]) {
    const perUser = await this.getUserTotals(userIds);
    const total = Object.values(perUser).reduce((sum, value) => sum + value, 0);

    return { total, perUser };
  }

  /**
   * DEDUCT PROJECT BUDGET proportionally from users
   */
async deductProportionally(
  userTotals: Record<number, number>,
  budget: number
): Promise<void> {
  const total = Object.values(userTotals).reduce((sum, v) => sum + v, 0);

  if (total < budget) {
    throw new Error("Insufficient total contributions to cover project budget");
  }

  const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD

  for (const userId of Object.keys(userTotals).map(Number)) {
    const share = (userTotals[userId] / total) * budget;

    const { error } = await supabase.from("contributions").insert({
      user_id: userId,
      amount: -share,
      status: "deduction",
      description: "Project approved – proportional deduction applied",
      date_paid: today,    // ✔ REQUIRED FIX
    });

    if (error) throw error;
  }
}

  /**
   * Global totals API helper
   */
  async getGlobalTotals() {
    const userIds = await this.getAllUserIds();
    const { total, perUser } = await this.getTotalContribution(userIds);

    return {
      total_contributions: total,
      contributors: Object.entries(perUser).map(([userId, amount]) => ({
        user_id: Number(userId),
        total_contribution: amount
      })),
    };
  }
}
