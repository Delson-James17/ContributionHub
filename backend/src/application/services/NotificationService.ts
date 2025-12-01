import { NotificationRepositoryImpl } from "../../infrastructure/repositories/NotificationRepositoryImpl";

const repo = new NotificationRepositoryImpl();

export class NotificationService {
  static async send(
    userId: number,
    title: string,
    message: string,
    type: string = "info"
  ) {
    return repo.create({
      user_id: userId,
      title,
      message,
      type
    });
  }
}
