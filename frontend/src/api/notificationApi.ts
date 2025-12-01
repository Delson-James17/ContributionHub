import { api } from "./axiosClient";

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  date: string; // ISO timestamp
}

export const notificationApi = {
  getAll: () => api.get<NotificationItem[]>("/notifications"),

  markAsRead: (id: string) =>
    api.patch(`/notifications/${id}/read`, {}),
};
