import api from './api';

export interface NotificationDTO {
  id: number;
  titre: string;
  message: string;
  lu: boolean;
  emailEnvoye: boolean;
  dateCreation: string;
}

export const notificationService = {
  getMyNotifications: async () => {
    const response = await api.get<NotificationDTO[]>('/notifications');
    return response.data;
  },
  getUnreadCount: async () => {
    const response = await api.get<number>('/notifications/unread-count');
    return response.data;
  },
  markAsRead: async (id: number) => {
    await api.put(`/notifications/${id}/read`);
  }
};
