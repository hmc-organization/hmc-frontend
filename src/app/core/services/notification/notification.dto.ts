export interface NotificationPreferenceDTO {
  inAppEnabled?: boolean; // Required backend property
  smsEnabled: boolean;
  emailEnabled: boolean;
  whatsappEnabled: boolean;
}

export interface NotificationResponse {
  id: number;
  title: string;
  message: string;
  type: 'CRITICAL' | 'INFO' | 'SUCCESS' | 'WARNING';
  isRead: boolean;
  createdAt: string;
}
