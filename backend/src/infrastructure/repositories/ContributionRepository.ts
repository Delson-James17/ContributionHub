import { Contribution } from "../../domain/entities/Contribution";

export interface ContributionRepository {
  create(contribution: Partial<Contribution>): Promise<Contribution>;
  findById(id: number): Promise<Contribution | null>;
  listByUser(userId: number): Promise<Contribution[]>;
  listByProject(projectId: number): Promise<Contribution[]>;
  getMonthlySummary(year: number): Promise<any[]>;
  updateStatus(
    id: number,
    status: "approved" | "rejected",
    reviewedBy: number,
    reviewedByName: string
  ): Promise<Contribution>;
  listByStatus(
    status: "pending" | "approved" | "rejected"
  ): Promise<Contribution[]>;
  deductGlobal(amount: number): Promise<{ success: boolean }>;
}
