import { ContributionRepository } from "../../../infrastructure/repositories/ContributionRepository";

export class ListPendingContributions {
  constructor(private repo: ContributionRepository) {}

  async execute() {
    return await this.repo.listByStatus("pending");
  }
}
