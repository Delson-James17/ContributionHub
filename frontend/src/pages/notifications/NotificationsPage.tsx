import { useEffect, useState, useCallback } from "react";
import {notificationApi} from "../../api/notificationApi";
import type { NotificationItem } from "../../api/notificationApi";
import {supabase}  from "./../../supabase/supabaseClient";

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = useCallback(async () => {
    try {
      const res = await notificationApi.getAll();
      setNotifications(res.data);
    } catch (err) {
      console.error("Failed to load notifications:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const markRead = async (id: string) => {
    try {
      await notificationApi.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
    } catch {
      alert("Failed to update notification.");
    }
  };

useEffect(() => {
  loadNotifications();

  // Enable real-time notifications via Supabase
  const channel = supabase
    .channel("notifications-changes")
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "notifications",
      },
      (payload) => {
        setNotifications((prev) => [payload.new as NotificationItem, ...prev]);
      }
    )
    .subscribe();

  // Cleanup when leaving the page
  return () => {
    supabase.removeChannel(channel);
  };
}, [loadNotifications]);

  if (loading) return <p className="text-center mt-5">Loading notifications...</p>;

  return (
    <div className="container mt-4" style={{ maxWidth: "700px" }}>
      <h2 className="mb-4">Notifications</h2>

      {notifications.length === 0 && (
        <p className="text-muted text-center">No notifications yet.</p>
      )}

      <ul className="list-group shadow-sm">
        {notifications.map((n) => (
          <li
            key={n.id}
            className={`list-group-item d-flex justify-content-between align-items-start ${
              !n.isRead ? "bg-light" : ""
            }`}
          >
            <div>
              <h6 className="fw-bold mb-1">
                {n.title}{" "}
                {!n.isRead && (
                  <span className="badge bg-primary ms-2">New</span>
                )}
              </h6>
              <p className="mb-1">{n.message}</p>
              <small className="text-muted">
                {new Date(n.date).toLocaleString()}
              </small>
            </div>

            {!n.isRead && (
              <button
                className="btn btn-outline-primary btn-sm"
                onClick={() => markRead(n.id)}
              >
                Mark read
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default NotificationsPage;
