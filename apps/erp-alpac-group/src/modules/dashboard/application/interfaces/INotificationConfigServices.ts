import type { RegisterPushTokenRequest } from "../../domain/ApiContract/Requests/register-push-token.request";
import type { UnlinkPushTokenRequest } from "../../domain/ApiContract/Requests/unlink-push-token.request";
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
} from "../../domain/ApiContract/Responses/in-app-notification.response";

/**
 * Contrato de servicios para la configuración de notificaciones push (FCM)
 * e in-app dentro del ecosistema ERP.
 * @interface INotificationConfigServices
 */
export interface INotificationConfigServices {
  /**
   * Registra el token FCM del dispositivo en el perfil del usuario
   * dentro de la empresa especificada.
   * @param {RegisterPushTokenRequest} payload - payload para registrar el token FCM.
   * @returns {Promise<void>} Promesa que resuelve cuando el token fue registrado.
   * @throws {Error} Si el servidor no responde o si el company_id no es válido.
   */
  RegisterPushToken(payload: RegisterPushTokenRequest): Promise<void>;

  /**
   * Desvincula el token FCM del dispositivo del perfil del usuario
   * dentro de la empresa especificada.
   * @param {UnlinkPushTokenRequest} payload - payload para desvincular el token FCM.
   * @returns {Promise<void>} Promesa que resuelve cuando el token fue desvinculado.
   * @throws {Error} Si el servidor no responde o si el company_id no es válido.
   */
  UnlinkPushToken(payload: UnlinkPushTokenRequest): Promise<void>;

  /**
   * Obtiene el listado paginado de notificaciones in-app del usuario autenticado.
   */
  GetNotifications(
    params: GetNotificationsRequest,
  ): Promise<GetNotificationsResponse>;

  /**
   * Marca una notificación como leída.
   */
  MarkNotificationRead(
    companyId: string,
    notificationId: string,
  ): Promise<MarkNotificationReadResponse>;

  /**
   * Marca todas las notificaciones del usuario como leídas.
   */
  MarkAllNotificationsRead(
    companyId: string,
  ): Promise<MarkAllNotificationsReadResponse>;

  GetTopics(companyId: string): Promise<NotificationTopicItem[]>;
  GetBroadcasts(companyId: string): Promise<NotificationBroadcastItem[]>;
  CreateBroadcast(
    companyId: string,
    payload: CreateBroadcastPayload,
  ): Promise<unknown>;
  GetReminders(
    companyId: string,
    moduleId?: string,
  ): Promise<ScheduledReminderItem[]>;
  CreateReminder(
    companyId: string,
    payload: CreateReminderPayload,
  ): Promise<{ reminder_id: string; status: string }>;
  DeleteReminder(
    companyId: string,
    reminderId: string,
  ): Promise<{ deleted: boolean }>;
  GetPreferences(companyId: string): Promise<NotificationPreferencesDto>;
  SavePreferences(
    companyId: string,
    payload: UpdateNotificationPreferencesPayload,
  ): Promise<NotificationPreferencesDto>;
}