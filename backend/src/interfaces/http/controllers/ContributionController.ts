import { Request, Response } from "express";
import { ContributionRepositoryImpl } from "../../../infrastructure/repositories/ContributionRepositoryImpl";
import { UserRepositoryImpl } from "../../../infrastructure/repositories/UserRepositoryImpl";

import { SubmitContribution } from "../../../application/use-cases/contribution/SubmitContribution";
import { ReviewContribution } from "../../../application/use-cases/contribution/ReviewContribution";
import { ListMyContributions } from "../../../application/use-cases/contribution/ListMyContributions";
import { ListPendingContributions } from "../../../application/use-cases/contribution/ListPendingContributions";

import { StorageService } from "../../../infrastructure/storage/StorageService";

const contributionRepo = new ContributionRepositoryImpl();
const userRepo = new UserRepositoryImpl();
const storage = new StorageService();

export class ContributionController {

  // ------------------------------------------------------------
  // SUBMIT A CONTRIBUTION (Contributor)
  // ------------------------------------------------------------
  static async submit(req: Request & { user?: any }, res: Response) {
    try {
      const { amount, date_paid, proof_image_url } = req.body;

      const useCase = new SubmitContribution(contributionRepo);
      const contribution = await useCase.execute({
        amount,
        date_paid,
        proof_image_url,
        user_id: req.user.id,
      });

      res.status(201).json(contribution);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  // ------------------------------------------------------------
  // LIST MY CONTRIBUTIONS (with signed URLs)
  // ------------------------------------------------------------
  static async listMine(req: Request & { user?: any }, res: Response) {
    try {
      const useCase = new ListMyContributions(contributionRepo);
      const list = await useCase.execute(req.user.id);

      const enriched = await Promise.all(
        list.map(async (c) => ({
          ...c,
          proof_signed_url: c.proof_image_url
            ? await storage.getSignedUrl(c.proof_image_url)
            : null,
        }))
      );

      res.json(enriched);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  // ------------------------------------------------------------
  // REVIEW CONTRIBUTION (Manager)
  // ------------------------------------------------------------
  static async review(req: Request & { user?: any }, res: Response) {
    try {
      const { contributionId } = req.params;
      const { decision } = req.body;

      const useCase = new ReviewContribution(contributionRepo, userRepo);
      const result = await useCase.execute({
        contributionId: Number(contributionId),
        managerId: req.user.id,
        decision,
      });

      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  // ------------------------------------------------------------
  // LIST PENDING CONTRIBUTIONS (Manager)
  // ------------------------------------------------------------
  static async listPending(req: Request, res: Response) {
    try {
      const useCase = new ListPendingContributions(contributionRepo);
      const list = await useCase.execute();
      res.json(list);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  // ------------------------------------------------------------
  // NEW: GLOBAL CONTRIBUTION SUMMARY (Dashboard)
  // ------------------------------------------------------------
  static async summary(req: Request, res: Response) {
    try {
      const summary = await contributionRepo.getGlobalTotals();

      res.json({
        total_contributions: summary.total_contributions,
        contributors: summary.contributors,
      });
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }
}
