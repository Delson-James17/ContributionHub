import { ContributionRepository } from "../../../infrastructure/repositories/ContributionRepository";
import { UserRepository } from "../../../infrastructure/repositories/UserRepository";
import { NotificationService } from "../../services/NotificationService";

export class ReviewContribution {
  constructor(
    private contributionRepo: ContributionRepository,
    private userRepo: UserRepository
  ) {}

  async execute(input: {
    contributionId: number;
    managerId: number;    // <-- NUMBER AGAIN
    decision: "approved" | "rejected";
  }) {
    const contribution = await this.contributionRepo.findById(input.contributionId);
    if (!contribution) throw new Error("Contribution not found");

const manager = await this.userRepo.findById(input.managerId);
if (!manager) throw new Error("Manager not found");

const updated = await this.contributionRepo.updateStatus(
  input.contributionId,
  input.decision,
  input.managerId,
  manager.name
);


    const message =
      input.decision === "approved"
        ? `Your monthly contribution of ₱${contribution.amount} has been APPROVED by ${manager.name}.`
        : `Your monthly contribution of ₱${contribution.amount} has been REJECTED by ${manager.name}.`;

    await NotificationService.send(
      contribution.user_id,
      "contribution_review",
      message
    );

    // Update balance if approved
    if (input.decision === "approved") {
      const user = await this.userRepo.findById(contribution.user_id);
      if (!user) throw new Error("User not found");

      const newBalance = Number(user.balance || 0) + Number(contribution.amount);
      await this.userRepo.updateBalance(user.id, newBalance);
    }

    return updated;
  }
}
