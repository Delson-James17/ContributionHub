import { ContributionRepository } from "../../../infrastructure/repositories/ContributionRepository";

export class GetMonthlyContributions {
  constructor(private contributionRepo: ContributionRepository) {}

  async execute(year?: number) {
    const selectedYear = year ?? new Date().getFullYear();
    return this.contributionRepo.getMonthlySummary(selectedYear);
  }
}
