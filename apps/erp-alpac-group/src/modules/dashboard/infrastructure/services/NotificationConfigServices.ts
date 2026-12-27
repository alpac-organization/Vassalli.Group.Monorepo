import type { IHttpHandler } from "@app/core/ports";
import type { INotificationConfigServices } from "@app/modules/dashboard/application/interfaces/INotificationConfigServices";
import type { RegisterPushTokenRequest } from "@app/modules/dashboard/domain/ApiContract/Requests/register-push-token.request";
import type { UnlinkPushTokenRequest } from "@app/modules/dashboard/domain/ApiContract/Requests/unlink-push-token.request";
import type {
   CreateBroadcastPayload,
   CreateReminderPayload,
   GetNotificationsRequest,
   GetNotificationsResponse,
   MarkAllNotificationsReadResponse,
   MarkNotificationReadResponse,
   NotificationBroadcastItem,
   NotificationPreferencesDto,
   NotificationTopicItem,
   ScheduledReminderItem,
   UpdateNotificationPreferencesPayload,
} from "@app/modules/dashboard/domain/ApiContract/Responses/in-app-notification.response";

export class NotificationConfigServices implements INotificationConfigServices {

   private apiHandler: IHttpHandler;

   public constructor(httpHandler: IHttpHandler) {
      this.apiHandler = httpHandler;
   }

   public async RegisterPushToken(payload: RegisterPushTokenRequest): Promise<void> {
      try {

         const { company_id, token, device_name, device_installation_id, platform } = payload;

         const body: {
            token: string;
            device_name?: string;
            device_installation_id?: string;
            platform?: string;
         } = { token };

         if (device_name) body["device_name"] = device_name;
         if (device_installation_id) body["device_installation_id"] = device_installation_id;
         if (platform) body["platform"] = platform;

         await this.apiHandler.post(`/companies/${company_id}/notifications/register-device-token`, body);
      }
      catch (error) {
         throw error;
      }
   }

   public async UnlinkPushToken(payload: UnlinkPushTokenRequest): Promise<void> {
      try {
         const { company_id, token } = payload;         
         await this.apiHandler.post(`/companies/${company_id}/notifications/unlink-arn-token`, {
            token
         });
      }
      catch (error) {
         throw error;
      }
   }

   public async GetNotifications(params: GetNotificationsRequest): Promise<GetNotificationsResponse> {
      const { company_id, page = 1, page_size = 20, unread_only = false } = params;
      return await this.apiHandler.get<GetNotificationsResponse>(
         `/companies/${company_id}/notifications`,
         { params: { page, page_size, unread_only } },
      );
   }

   public async MarkNotificationRead(companyId: string, notificationId: string): Promise<MarkNotificationReadResponse> {
      return await this.apiHandler.patch<MarkNotificationReadResponse>(
         `/companies/${companyId}/notifications/${notificationId}/read`,
      );
   }

   public async MarkAllNotificationsRead(companyId: string): Promise<MarkAllNotificationsReadResponse> {
      return await this.apiHandler.patch<MarkAllNotificationsReadResponse>(
         `/companies/${companyId}/notifications/read-all`,
      );
   }

   public async GetTopics(companyId: string): Promise<NotificationTopicItem[]> {
      return await this.apiHandler.get<NotificationTopicItem[]>(
         `/companies/${companyId}/notification-topics`,
      );
   }

   public async GetBroadcasts(companyId: string): Promise<NotificationBroadcastItem[]> {
      return await this.apiHandler.get<NotificationBroadcastItem[]>(
         `/companies/${companyId}/notification-broadcasts`,
      );
   }

   public async CreateBroadcast(companyId: string, payload: CreateBroadcastPayload): Promise<unknown> {
      return await this.apiHandler.post(
         `/companies/${companyId}/notification-broadcasts`,
         payload,
      );
   }

   public async GetReminders(companyId: string, moduleId?: string): Promise<ScheduledReminderItem[]> {
      return await this.apiHandler.get<ScheduledReminderItem[]>(
         `/companies/${companyId}/reminders`,
         moduleId ? { params: { module_id: moduleId } } : undefined,
      );
   }

   public async CreateReminder(
      companyId: string,
      payload: CreateReminderPayload,
   ): Promise<{ reminder_id: string; status: string }> {
      return await this.apiHandler.post<{ reminder_id: string; status: string }>(
         `/companies/${companyId}/reminders`,
         payload,
      );
   }

   public async DeleteReminder(companyId: string, reminderId: string): Promise<{ deleted: boolean }> {
      return await this.apiHandler.delete<{ deleted: boolean }>(
         `/companies/${companyId}/reminders/${reminderId}`,
      );
   }

   public async GetPreferences(companyId: string): Promise<NotificationPreferencesDto> {
      return await this.apiHandler.get<NotificationPreferencesDto>(
         `/companies/${companyId}/notifications/preferences`,
      );
   }

   public async SavePreferences(
      companyId: string,
      payload: UpdateNotificationPreferencesPayload,
   ): Promise<NotificationPreferencesDto> {
      return await this.apiHandler.put<NotificationPreferencesDto>(
         `/companies/${companyId}/notifications/preferences`,
         payload,
      );
   }
}