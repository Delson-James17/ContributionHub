import { ContributionRepository } from "../../../infrastructure/repositories/ContributionRepository";

export class SubmitContribution {
  constructor(private contributionRepo: ContributionRepository) {}

  async execute(input: {
    user_id: number;
    amount: number;
    date_paid: string;
    proof_image_url: string | null;
  }) {
    return await this.contributionRepo.create({
      project_id: null, // project not required anymore
      user_id: input.user_id,
      amount: input.amount,
      date_paid: input.date_paid,
      proof_image_url: input.proof_image_url,
      status: "pending",
    });
  }
}
