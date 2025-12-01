import { Request, Response } from "express";
import { DashboardRepository } from "../../../infrastructure/repositories/DashboardRepository";
import { GetManagerDashboard } from "../../../application/use-cases/dashboard/GetManagerDashboard";
import { GetContributorDashboard } from "../../../application/use-cases/dashboard/GetContributorDashboard";
import { ContributionRepositoryImpl } from "../../../infrastructure/repositories/ContributionRepositoryImpl";
import { GetMonthlyContributions } from "../../../application/use-cases/dashboard/GetMonthlyContributions";
const contribRepo = new ContributionRepositoryImpl();
const dashRepo = new DashboardRepository();

export class DashboardController {

  static async manager(req: Request & { user?: any }, res: Response) {
    try {
      const useCase = new GetManagerDashboard(dashRepo);
      const result = await useCase.execute();
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  }

  static async me(req: Request & { user?: any }, res: Response) {
    try {
      const useCase = new GetContributorDashboard(dashRepo);
      const result = await useCase.execute(req.user.id);
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  }
  static async getMonthlyContributions(req: Request, res: Response) {
    try {
      const { year } = req.query;
      const useCase = new GetMonthlyContributions(contribRepo);
      const data = await useCase.execute(Number(year) || undefined);

      return res.json(data);
    } catch (err: any) {
      return res.status(400).json({ message: err.message });
    }
  }
}
