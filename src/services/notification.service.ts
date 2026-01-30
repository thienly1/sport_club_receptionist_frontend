import api from "./api";
import { Notification, NotificationListResponse } from "../types";


export const notificationService = {
  /**
   * Get all notifications for a club
   */
  getAll: async (
    clubId: string,
    params?: {
      page?: number;
      size?: number;
    }
  ): Promise<NotificationListResponse> => {
    const response = await api.get<NotificationListResponse>(
      "/notifications/",
      {
        params: {
          club_id: clubId,
          skip: ((params?.page || 1) - 1) * (params?.size || 20),
          limit: params?.size || 20,
        },
      }
    );
    return response.data;
  },

  /**
   * Get notification by ID
   */
  getById: async (id: string): Promise<Notification> => {
    const response = await api.get<Notification>(`/notifications/${id}`);
    return response.data;
  },

  /**
   * Mark notification as read
   */
  markAsRead: async (id: string): Promise<void> => {
    await api.patch(`/notifications/${id}/read`);
  },

  /**
   * Mark all notifications as read
   */
  markAllAsRead: async (clubId: string): Promise<void> => {
    await api.post(`/notifications/mark-all-read`, { club_id: clubId });
  },

  /**
   * Delete notification
   */
  delete: async (id: string): Promise<void> => {
    await api.delete(`/notifications/${id}`);
  },

  /**
   * Get unread count
   */
  getUnreadCount: async (clubId: string): Promise<number> => {
    const response = await api.get<{ count: number }>(
      "/notifications/unread-count",
      {
        params: { club_id: clubId },
      }
    );
    return response.data.count;
  },
};
