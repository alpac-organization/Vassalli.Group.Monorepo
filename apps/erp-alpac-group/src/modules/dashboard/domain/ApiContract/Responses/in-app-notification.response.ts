export interface InAppNotificationItem {
  notification_id: string;
  company_id: string;
  user_id?: string;
  title: string;
  description: string;
  path_redirect: string;
  additional_data?: string | null;
  was_read: boolean;
  created_at: string;
}

export interface GetNotificationsRequest {
  company_id: string;
  page?: number;
  page_size?: number;
  unread_only?: boolean;
}

export interface GetNotificationsResponse {
  items: InAppNotificationItem[];
  total: number;
  unread_count: number;
  page: number;
  page_size: number;
}

export interface MarkNotificationReadResponse {
  notification_id: string;
  was_read: boolean;
}

export interface MarkAllNotificationsReadResponse {
  updated_count: number;
}
