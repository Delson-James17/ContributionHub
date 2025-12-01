export interface NotificationRepository {
  getAll(userId: number): Promise<any[]>;
  getUnreadCount(userId: number): Promise<number>;
  markAllRead(userId: number): Promise<void>;
  create(data: {
    user_id: number;
    title: string;
    type: string;
    message: string;
  }): Promise<void>;
}
