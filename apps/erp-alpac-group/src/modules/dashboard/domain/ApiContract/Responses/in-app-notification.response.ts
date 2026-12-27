export interface InAppNotificationItem {
  notification_id: string;
  company_id: string;
  module_id?: string | null;
  user_id?: string;
  title: string;
  description: string;
  image_url?: string | null;
  event_code?: string | null;
  severity?: "info" | "warning" | "error" | "success" | "action_required" | string | null;
  path_redirect: string;
  additional_data?: string | null;
  was_read: boolean;
  read_at?: string | null;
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
  has_more?: boolean;
  next_page?: number | null;
}

export interface MarkNotificationReadResponse {
  notification_id: string;
  was_read: boolean;
}

export interface MarkAllNotificationsReadResponse {
  updated_count: number;
}

export interface NotificationTopicItem {
  topic_id: string;
  scope_type: "global" | "company" | "module";
  company_id: string | null;
  module_id: string | null;
  topic_key: string;
  display_name: string;
  description: string | null;
}

export interface NotificationBroadcastItem {
  broadcast_id: string;
  company_id: string | null;
  module_id: string | null;
  module_name: string | null;
  topic_key: string | null;
  scope_type: string;
  title: string;
  message: string;
  image_url: string | null;
  path_redirect: string | null;
  send_in_app: boolean;
  send_push: boolean;
  send_email: boolean;
  scheduled_at: string | null;
  status: string;
  sent_at: string | null;
  created_at: string;
}

export interface CreateBroadcastPayload {
  scope_type: "global" | "company" | "module";
  module_id?: string | null;
  branch_id?: string | null;
  role_id?: string | null;
  topic_key?: string | null;
  title: string;
  message: string;
  image_url?: string | null;
  path_redirect?: string | null;
  send_push: boolean;
  send_email: boolean;
  scheduled_at?: string | null;
}

export interface ScheduledReminderItem {
  reminder_id: string;
  company_id: string | null;
  module_id: string | null;
  module_name: string | null;
  reminder_type: "reminder" | "holiday" | "event";
  title: string;
  description: string | null;
  image_url: string | null;
  path_redirect: string | null;
  remind_at: string;
  recurrence_rule: "none" | "daily" | "weekly" | "monthly" | "yearly";
  status: string;
  last_sent_at: string | null;
}

export interface CreateReminderPayload {
  reminder_type: "reminder" | "holiday" | "event";
  module_id?: string | null;
  target_profile_id?: string | null;
  topic_id?: string | null;
  title: string;
  description?: string | null;
  image_url?: string | null;
  path_redirect?: string | null;
  remind_at: string;
  recurrence_rule: "none" | "daily" | "weekly" | "monthly" | "yearly";
  is_global?: boolean;
}

export interface NotificationPreferencesDto {
  allow_in_app: boolean;
  allow_push: boolean;
  allow_email: boolean;
  push_permission_status: string;
}

export interface UpdateNotificationPreferencesPayload {
  module_id?: string | null;
  allow_in_app: boolean;
  allow_push: boolean;
  allow_email: boolean;
  push_permission_status?: string;
}
