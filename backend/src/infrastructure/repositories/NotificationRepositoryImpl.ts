import {supabase} from "../supabase/supabaseClient";
import { NotificationRepository } from "./NotificationRepository";

export class NotificationRepositoryImpl implements NotificationRepository {
  async getAll(userId: number) {
    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);
    return data;
  }

  async getUnreadCount(userId: number) {
    const { count, error } = await supabase
      .from("notifications")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("read", false);

    if (error) throw new Error(error.message);
    return count ?? 0;
  }

  async markAllRead(userId: number) {
    const { error } = await supabase
      .from("notifications")
      .update({ read: true })
      .eq("user_id", userId);

    if (error) throw new Error(error.message);
  }

  async create(notification: {
    user_id: number;
    title: string;
    message: string;
    type?: string;
  }) {
    const { data, error } = await supabase
      .from("notifications")
      .insert({
        user_id: notification.user_id,
        title: notification.title,
        message: notification.message,
        type: notification.type ?? "info",
        is_read: false,
      })
      .select("*")
      .single();

    if (error) throw new Error(error.message);
    return data;
  }

}
