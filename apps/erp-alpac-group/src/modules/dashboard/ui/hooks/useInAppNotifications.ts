import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AxiosHttpAdapter, httpHandler } from "@app/core/adapters/axiosAdapter";
import { CookieStorageAdapter } from "@app/core/adapters/cookie-storage-adapter";
import { NotificationConfigServices } from "@app/modules/dashboard/infrastructure/services/NotificationConfigServices";
import type {
  GetNotificationsRequest,
  GetNotificationsResponse,
  InAppNotificationItem,
} from "@app/modules/dashboard/domain/ApiContract/Responses/in-app-notification.response";

const notificationServices = new NotificationConfigServices(httpHandler);

export const IN_APP_NOTIFICATIONS_QUERY_KEY = "in-app-notifications";

export const useInAppNotifications = (
  params: GetNotificationsRequest,
  enabled = true,
) => {
  const queryClient = useQueryClient();
  const { company_id, page = 1, page_size = 20, unread_only = false } = params;

  const query = useQuery<GetNotificationsResponse>({
    queryKey: [
      IN_APP_NOTIFICATIONS_QUERY_KEY,
      company_id,
      page,
      page_size,
      unread_only,
    ],
    queryFn: () =>
      notificationServices.GetNotifications({
        company_id,
        page,
        page_size,
        unread_only,
      }),
    enabled: enabled && Boolean(company_id) && CookieStorageAdapter.hasSession(),
    staleTime: 30_000,
  });

  const markAsRead = useMutation({
    mutationFn: (notificationId: string) =>
      notificationServices.MarkNotificationRead(company_id, notificationId),
    onSuccess: (_data, notificationId) => {
      queryClient.setQueriesData<GetNotificationsResponse>(
        { queryKey: [IN_APP_NOTIFICATIONS_QUERY_KEY, company_id] },
        (prev) => {
          if (!prev) return prev;
          let decremented = false;
          const items = prev.items.map((item) => {
            if (item.notification_id !== notificationId || item.was_read) {
              return item;
            }
            decremented = true;
            return { ...item, was_read: true };
          });
          return {
            ...prev,
            items,
            unread_count: decremented
              ? Math.max(0, prev.unread_count - 1)
              : prev.unread_count,
          };
        },
      );
    },
  });

  const markAllAsRead = useMutation({
    mutationFn: () => notificationServices.MarkAllNotificationsRead(company_id),
    onSuccess: () => {
      queryClient.setQueriesData<GetNotificationsResponse>(
        { queryKey: [IN_APP_NOTIFICATIONS_QUERY_KEY, company_id] },
        (prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            items: prev.items.map((item) => ({ ...item, was_read: true })),
            unread_count: 0,
          };
        },
      );
    },
  });

  return {
    notifications: query.data?.items ?? [],
    total: query.data?.total ?? 0,
    unreadCount: query.data?.unread_count ?? 0,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    refetch: query.refetch,
    markAsRead,
    markAllAsRead,
  };
};

export const useNotificationsStream = (
  companyId: string,
  enabled = true,
  onNotification?: (notification: InAppNotificationItem) => void,
) => {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!enabled || !companyId || !CookieStorageAdapter.hasSession()) return;

    const baseUrl = (import.meta.env.VITE_API_URL ?? "").replace(/\/+$/, "");
    if (!baseUrl) return;

    const apiKey = (import.meta.env.VITE_API_KEY ?? "").trim();
    let isDisposed = false;
    let abortController: AbortController | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

    const scheduleReconnect = () => {
      if (isDisposed) return;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      reconnectTimer = setTimeout(() => {
        void connect();
      }, 4000);
    };

    const applyIncoming = (incoming: InAppNotificationItem) => {
      queryClient.setQueriesData<GetNotificationsResponse>(
        { queryKey: [IN_APP_NOTIFICATIONS_QUERY_KEY, companyId] },
        (prev) => {
          if (!prev) return prev;
          const exists = prev.items.some(
            (i) => i.notification_id === incoming.notification_id,
          );
          if (exists) return prev;
          return {
            ...prev,
            items: [incoming, ...prev.items],
            total: prev.total + 1,
            unread_count: incoming.was_read
              ? prev.unread_count
              : prev.unread_count + 1,
          };
        },
      );
      onNotification?.(incoming);
    };

    const connect = async () => {
      if (isDisposed || !CookieStorageAdapter.hasSession()) return;

      abortController?.abort();
      abortController = new AbortController();

      const headers: Record<string, string> = {
        Accept: "text/event-stream",
      };
      if (apiKey) headers["x-api-key"] = apiKey;

      const token = AxiosHttpAdapter.getAccessToken();
      if (token) headers["Authorization"] = `Bearer ${token}`;

      try {
        const response = await fetch(
          `${baseUrl}/companies/${companyId}/notifications/stream`,
          {
            method: "GET",
            credentials: "include",
            headers,
            signal: abortController.signal,
            cache: "no-store",
          },
        );

        if (!response.ok || !response.body) {
          scheduleReconnect();
          return;
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder("utf-8");
        let buffer = "";
        let currentEvent = "";

        while (!isDisposed) {
          const { value, done } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split(/\r?\n/);
          buffer = lines.pop() ?? "";

          for (const rawLine of lines) {
            const line = rawLine.trim();
            if (line === "") {
              currentEvent = "";
              continue;
            }
            if (line.startsWith(":")) continue;

            if (line.startsWith("event:")) {
              currentEvent = line.slice("event:".length).trim();
              continue;
            }

            if (
              line.startsWith("data:") &&
              currentEvent === "notification_created"
            ) {
              const rawJson = line.slice("data:".length).trim();
              try {
                const parsed = JSON.parse(rawJson) as InAppNotificationItem;
                if (parsed?.notification_id) {
                  applyIncoming(parsed);
                }
              } catch {
                // ignore malformed SSE payload
              }
            }
          }
        }

        if (!isDisposed) scheduleReconnect();
      } catch {
        if (!isDisposed) scheduleReconnect();
      }
    };

    void connect();

    return () => {
      isDisposed = true;
      abortController?.abort();
      if (reconnectTimer) clearTimeout(reconnectTimer);
    };
  }, [companyId, enabled, onNotification, queryClient]);
};
