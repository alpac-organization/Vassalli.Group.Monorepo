import { useEffect, useMemo, useState } from "react";
import {
  type InfiniteData,
  type QueryClient,
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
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
export const DEFAULT_NOTIFICATIONS_PAGE_SIZE = 5;

let sharedAudio: HTMLAudioElement | null = null;
let audioUnlockAttached = false;
let lastPlayedKey: string | null = null;
let lastPlayedAt = 0;

function ensurePreloadedAudio(): HTMLAudioElement | null {
  if (typeof window === "undefined") return null;
  if (!sharedAudio) {
    sharedAudio = new Audio("/notification.wav");
    sharedAudio.preload = "auto";
    sharedAudio.load();
  }
  if (!audioUnlockAttached) {
    audioUnlockAttached = true;
    const unlock = () => {
      if (!sharedAudio) return;
      const prevMuted = sharedAudio.muted;
      sharedAudio.muted = true;
      void sharedAudio
        .play()
        .then(() => {
          if (!sharedAudio) return;
          sharedAudio.pause();
          sharedAudio.currentTime = 0;
          sharedAudio.muted = prevMuted;
        })
        .catch(() => {
          if (sharedAudio) sharedAudio.muted = prevMuted;
        });
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
    window.addEventListener("pointerdown", unlock, { passive: true });
    window.addEventListener("keydown", unlock, { passive: true });
  }
  return sharedAudio;
}

export function playNotificationSound(dedupKey?: string) {
  if (typeof window === "undefined") return;
  const now = Date.now();
  if (dedupKey && lastPlayedKey === dedupKey && now - lastPlayedAt < 4000) {
    return;
  }
  if (!dedupKey && now - lastPlayedAt < 600) {
    return;
  }
  lastPlayedKey = dedupKey ?? null;
  lastPlayedAt = now;

  try {
    const audio = ensurePreloadedAudio();
    if (!audio) return;
    audio.muted = false;
    audio.currentTime = 0;
    void audio.play().catch(() => {
      // El navegador puede bloquear audio hasta que exista interacción previa del usuario.
    });
  } catch {
    // ignore audio errors
  }
}

export const useInAppNotifications = (
  params: Omit<GetNotificationsRequest, "page">,
  enabled = true,
) => {
  const queryClient = useQueryClient();
  const {
    company_id,
    page_size = DEFAULT_NOTIFICATIONS_PAGE_SIZE,
    unread_only = false,
  } = params;

  const query = useInfiniteQuery<
    GetNotificationsResponse,
    Error,
    InfiniteData<GetNotificationsResponse>,
    readonly [string, string, number, boolean],
    number
  >({
    queryKey: [
      IN_APP_NOTIFICATIONS_QUERY_KEY,
      company_id,
      page_size,
      unread_only,
    ] as const,
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      notificationServices.GetNotifications({
        company_id,
        page: pageParam,
        page_size,
        unread_only,
      }),
    getNextPageParam: (lastPage, allPages) => {
      if (typeof lastPage.next_page === "number") {
        return lastPage.next_page;
      }
      if (lastPage.has_more === false) {
        return undefined;
      }
      const loadedCount = allPages.reduce(
        (acc, p) => acc + (p.items?.length ?? 0),
        0,
      );
      if (
        loadedCount < (lastPage.total ?? 0) &&
        (lastPage.items?.length ?? 0) > 0
      ) {
        return (lastPage.page ?? allPages.length) + 1;
      }
      return undefined;
    },
    enabled:
      enabled && Boolean(company_id) && CookieStorageAdapter.hasSession(),
    staleTime: 30_000,
  });

  const notifications = useMemo(() => {
    const pages = query.data?.pages ?? [];
    if (pages.length === 0) return [];
    const seen = new Set<string>();
    const merged: InAppNotificationItem[] = [];
    for (const page of pages) {
      for (const item of page.items ?? []) {
        if (!seen.has(item.notification_id)) {
          seen.add(item.notification_id);
          merged.push(item);
        }
      }
    }
    return merged;
  }, [query.data]);

  const firstPage = query.data?.pages[0];

  const markAsRead = useMutation({
    mutationFn: (notificationId: string) =>
      notificationServices.MarkNotificationRead(company_id, notificationId),
    onSuccess: (_data, notificationId) => {
      queryClient.setQueriesData<InfiniteData<GetNotificationsResponse>>(
        { queryKey: [IN_APP_NOTIFICATIONS_QUERY_KEY, company_id] },
        (prev) => {
          if (!prev?.pages?.length) return prev;
          let wasUnread = false;
          for (const page of prev.pages) {
            if (
              page.items.some(
                (it) => it.notification_id === notificationId && !it.was_read,
              )
            ) {
              wasUnread = true;
              break;
            }
          }
          if (!wasUnread) return prev;

          const nowIso = new Date().toISOString();
          return {
            ...prev,
            pages: prev.pages.map((page) => ({
              ...page,
              unread_count: Math.max(0, page.unread_count - 1),
              items: page.items.map((item) =>
                item.notification_id === notificationId
                  ? { ...item, was_read: true, read_at: nowIso }
                  : item,
              ),
            })),
          };
        },
      );
    },
  });

  const markAllAsRead = useMutation({
    mutationFn: () => notificationServices.MarkAllNotificationsRead(company_id),
    onSuccess: () => {
      const nowIso = new Date().toISOString();
      queryClient.setQueriesData<InfiniteData<GetNotificationsResponse>>(
        { queryKey: [IN_APP_NOTIFICATIONS_QUERY_KEY, company_id] },
        (prev) => {
          if (!prev?.pages?.length) return prev;
          return {
            ...prev,
            pages: prev.pages.map((page) => ({
              ...page,
              unread_count: 0,
              items: page.items.map((item) => ({
                ...item,
                was_read: true,
                read_at: item.read_at ?? nowIso,
              })),
            })),
          };
        },
      );
      void queryClient.invalidateQueries({
        queryKey: [IN_APP_NOTIFICATIONS_QUERY_KEY, company_id],
      });
    },
  });

  return {
    notifications,
    total: firstPage?.total ?? 0,
    unreadCount: firstPage?.unread_count ?? 0,
    hasNextPage: Boolean(query.hasNextPage),
    isFetchingNextPage: query.isFetchingNextPage,
    fetchNextPage: query.fetchNextPage,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    refetch: query.refetch,
    markAsRead,
    markAllAsRead,
  };
};

// Gestor SSE compartido por pestaña: garantiza 1 sola conexión SSE activa por empresa
// aunque Navbar, TopNavbar y NotificationSidebar usen el hook al mismo tiempo.
interface SharedStreamSession {
  companyId: string;
  subscribers: Set<(live: boolean) => void>;
  listeners: Set<(item: InAppNotificationItem) => void>;
  isLive: boolean;
  dispose: () => void;
}

let activeSession: SharedStreamSession | null = null;

function ensureSharedStream(
  companyId: string,
  queryClient: QueryClient,
): SharedStreamSession {
  if (activeSession && activeSession.companyId === companyId) {
    return activeSession;
  }

  activeSession?.dispose();

  const subscribers = new Set<(live: boolean) => void>();
  const listeners = new Set<(item: InAppNotificationItem) => void>();
  const seenNotificationIds = new Set<string>();
  let isDisposed = false;
  let abortController: AbortController | null = null;
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

  ensurePreloadedAudio();

  const session: SharedStreamSession = {
    companyId,
    subscribers,
    listeners,
    isLive: false,
    dispose: () => {
      isDisposed = true;
      abortController?.abort();
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (activeSession === session) {
        activeSession = null;
      }
    },
  };

  const setLive = (live: boolean) => {
    if (session.isLive === live) return;
    session.isLive = live;
    for (const sub of subscribers) sub(live);
  };

  const scheduleReconnect = () => {
    setLive(false);
    if (isDisposed) return;
    if (reconnectTimer) clearTimeout(reconnectTimer);
    reconnectTimer = setTimeout(() => {
      void connect();
    }, 3500);
  };

  const applyIncoming = (incoming: InAppNotificationItem) => {
    const alreadySeen = seenNotificationIds.has(incoming.notification_id);
    if (!alreadySeen) {
      seenNotificationIds.add(incoming.notification_id);
      if (!incoming.was_read) {
        playNotificationSound(incoming.notification_id);
      }
    }

    queryClient.setQueriesData<InfiniteData<GetNotificationsResponse>>(
      { queryKey: [IN_APP_NOTIFICATIONS_QUERY_KEY, companyId] },
      (prev) => {
        if (!prev?.pages?.length) return prev;
        const exists = prev.pages.some((p) =>
          p.items.some((i) => i.notification_id === incoming.notification_id),
        );
        if (exists) return prev;

        return {
          ...prev,
          pages: prev.pages.map((page, index) => ({
            ...page,
            total: page.total + 1,
            unread_count: incoming.was_read
              ? page.unread_count
              : page.unread_count + 1,
            items: index === 0 ? [incoming, ...page.items] : page.items,
          })),
        };
      },
    );

    for (const listener of listeners) {
      listener(incoming);
    }
  };

  const connect = async () => {
    if (isDisposed || !CookieStorageAdapter.hasSession()) return;

    const baseUrl = (import.meta.env.VITE_API_URL ?? "").replace(/\/+$/, "");
    if (!baseUrl) return;

    const apiKey = (import.meta.env.VITE_API_KEY ?? "").trim();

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

      setLive(true);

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

  activeSession = session;
  void connect();
  return session;
}

export const useNotificationsStream = (
  companyId: string,
  enabled = true,
  onNotification?: (notification: InAppNotificationItem) => void,
): { isLive: boolean } => {
  const queryClient = useQueryClient();
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    if (!enabled || !companyId || !CookieStorageAdapter.hasSession()) {
      setIsLive(false);
      return;
    }

    const session = ensureSharedStream(companyId, queryClient);
    setIsLive(session.isLive);

    session.subscribers.add(setIsLive);
    if (onNotification) {
      session.listeners.add(onNotification);
    }

    return () => {
      session.subscribers.delete(setIsLive);
      if (onNotification) {
        session.listeners.delete(onNotification);
      }
      if (session.subscribers.size === 0) {
        session.dispose();
      }
    };
  }, [companyId, enabled, onNotification, queryClient]);

  return { isLive };
};
