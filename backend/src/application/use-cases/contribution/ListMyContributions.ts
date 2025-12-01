import { ContributionRepository } from "../../../infrastructure/repositories/ContributionRepository";

export class ListMyContributions {
  constructor(private contributionRepo: ContributionRepository) {}

  async execute(userId: number) {
    return await this.contributionRepo.listByUser(userId);
  }
}
