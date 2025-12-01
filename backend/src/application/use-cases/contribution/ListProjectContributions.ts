import { ContributionRepository } from "../../../infrastructure/repositories/ContributionRepository";

export class ListProjectContributions {
  constructor(private contributionRepo: ContributionRepository) {}

  async execute(projectId: number) {
    return await this.contributionRepo.listByProject(projectId);
  }
}
