import { Request, Response } from "express";
import { NotificationRepositoryImpl } from "../../../infrastructure/repositories/NotificationRepositoryImpl";

const repo = new NotificationRepositoryImpl();

export class NotificationController {
  static async list(req: Request & { user?: any }, res: Response) {
    try {
      const list = await repo.getAll(req.user.id);
      res.json(list);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async summary(req: Request & { user?: any }, res: Response) {
    try {
      const count = await repo.getUnreadCount(req.user.id);
      res.json({ unread_count: count });
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async markAllRead(req: Request & { user?: any }, res: Response) {
    try {
      await repo.markAllRead(req.user.id);
      res.json({ success: true });
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }
}
