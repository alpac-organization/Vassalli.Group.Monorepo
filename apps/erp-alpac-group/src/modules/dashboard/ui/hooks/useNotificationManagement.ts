import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { httpHandler } from "@app/core/adapters/axiosAdapter";
import { CookieStorageAdapter } from "@app/core/adapters/cookie-storage-adapter";
import { NotificationConfigServices } from "@app/modules/dashboard/infrastructure/services/NotificationConfigServices";
import type {
  CreateBroadcastPayload,
  CreateReminderPayload,
  UpdateNotificationPreferencesPayload,
} from "@app/modules/dashboard/domain/ApiContract/Responses/in-app-notification.response";

const service = new NotificationConfigServices(httpHandler);

export const NOTIFICATION_TOPICS_KEY = "notification-topics";
export const NOTIFICATION_BROADCASTS_KEY = "notification-broadcasts";
export const NOTIFICATION_REMINDERS_KEY = "notification-reminders";
export const NOTIFICATION_PREFERENCES_KEY = "notification-preferences";

export const useNotificationBroadcasts = (companyId: string, enabled = true) => {
  const queryClient = useQueryClient();

  const topicsQuery = useQuery({
    queryKey: [NOTIFICATION_TOPICS_KEY, companyId],
    queryFn: () => service.GetTopics(companyId),
    enabled: enabled && Boolean(companyId) && CookieStorageAdapter.hasSession(),
  });

  const broadcastsQuery = useQuery({
    queryKey: [NOTIFICATION_BROADCASTS_KEY, companyId],
    queryFn: () => service.GetBroadcasts(companyId),
    enabled: enabled && Boolean(companyId) && CookieStorageAdapter.hasSession(),
  });

  const createBroadcast = useMutation({
    mutationFn: (payload: CreateBroadcastPayload) =>
      service.CreateBroadcast(companyId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: [NOTIFICATION_BROADCASTS_KEY, companyId],
      });
      void queryClient.invalidateQueries({
        queryKey: [NOTIFICATION_TOPICS_KEY, companyId],
      });
    },
  });

  return {
    topicsQuery,
    broadcastsQuery,
    createBroadcast,
  };
};

export const useScheduledReminders = (
  companyId: string,
  moduleId?: string,
  enabled = true,
) => {
  const queryClient = useQueryClient();

  const remindersQuery = useQuery({
    queryKey: [NOTIFICATION_REMINDERS_KEY, companyId, moduleId ?? "all"],
    queryFn: () => service.GetReminders(companyId, moduleId),
    enabled: enabled && Boolean(companyId) && CookieStorageAdapter.hasSession(),
  });

  const createReminder = useMutation({
    mutationFn: (payload: CreateReminderPayload) =>
      service.CreateReminder(companyId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: [NOTIFICATION_REMINDERS_KEY, companyId],
      });
    },
  });

  const deleteReminder = useMutation({
    mutationFn: (reminderId: string) =>
      service.DeleteReminder(companyId, reminderId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: [NOTIFICATION_REMINDERS_KEY, companyId],
      });
    },
  });

  return {
    remindersQuery,
    createReminder,
    deleteReminder,
  };
};

export const useNotificationPreferences = (companyId: string, enabled = true) => {
  const queryClient = useQueryClient();

  const preferencesQuery = useQuery({
    queryKey: [NOTIFICATION_PREFERENCES_KEY, companyId],
    queryFn: () => service.GetPreferences(companyId),
    enabled: enabled && Boolean(companyId) && CookieStorageAdapter.hasSession(),
  });

  const savePreferences = useMutation({
    mutationFn: (payload: UpdateNotificationPreferencesPayload) =>
      service.SavePreferences(companyId, payload),
    onMutate: async (payload) => {
      await queryClient.cancelQueries({
        queryKey: [NOTIFICATION_PREFERENCES_KEY, companyId],
      });
      const previous = queryClient.getQueryData([
        NOTIFICATION_PREFERENCES_KEY,
        companyId,
      ]);
      queryClient.setQueryData([NOTIFICATION_PREFERENCES_KEY, companyId], {
        allow_in_app: payload.allow_in_app,
        allow_push: payload.allow_push,
        allow_email: payload.allow_email,
        push_permission_status: payload.push_permission_status ?? "default",
      });
      return { previous };
    },
    onError: (_err, _payload, context) => {
      if (context?.previous !== undefined) {
        queryClient.setQueryData(
          [NOTIFICATION_PREFERENCES_KEY, companyId],
          context.previous,
        );
      }
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(
        [NOTIFICATION_PREFERENCES_KEY, companyId],
        updated,
      );
    },
  });

  return {
    preferencesQuery,
    savePreferences,
  };
};
