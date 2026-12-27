import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Drawer } from "@alpac/design-system";
import { Bell, CheckCheck, Loader2, Settings } from "lucide-react";
import { useNotificationSidebarStore } from "@app/shared/stores/useNotificationSidebarStore";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { Notification } from "@app/shared/components/notification/notification/notification";
import type { NotificationVisualCategory } from "@app/shared/components/notification/notification/notification.type";
import {
  DEFAULT_NOTIFICATIONS_PAGE_SIZE,
  useInAppNotifications,
  useNotificationsStream,
} from "@app/modules/dashboard/ui/hooks/useInAppNotifications";
import type { InAppNotificationItem } from "@app/modules/dashboard/domain/ApiContract/Responses/in-app-notification.response";

type FilterTab = "all" | "unread";

function formatRelativeTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSec < 60) return "Ahora";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours}h`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return "Ayer";
  if (diffDays < 7) return `${diffDays}d`;
  return date.toLocaleDateString("es-NI", { day: "2-digit", month: "short" });
}

function formatFullDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("es-NI", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function inferVisualCategory(
  item: InAppNotificationItem,
): NotificationVisualCategory {
  const code = (item.event_code ?? "").toLowerCase();
  const severity = (item.severity ?? "").toLowerCase();
  const text = `${item.title ?? ""} ${item.description ?? ""}`.toLowerCase();

  if (code.includes("broadcast") || code.includes("topic")) return "broadcast";
  if (code.includes("reminder") || code.includes("holiday")) return "reminder";
  if (
    severity === "error" ||
    text.includes("rechazad") ||
    text.includes("anulad") ||
    text.includes("denegad")
  ) {
    return "rejected";
  }
  if (severity === "warning" || severity === "action_required") {
    return "warning";
  }
  if (
    severity === "success" ||
    text.includes("aprobad") ||
    text.includes("confirmad") ||
    text.includes("completad")
  ) {
    return "approved";
  }
  return "default";
}

export const NotificationSidebar = () => {
  const navigate = useNavigate();
  const { isOpen, closeNotifications } = useNotificationSidebarStore();
  const companyId = useUserStore((state) => state.companyId);
  const companyAlias = useUserStore((state) => state.companyAlias);

  const [filter, setFilter] = useState<FilterTab>("all");
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const {
    notifications,
    total,
    unreadCount,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    isLoading,
    markAsRead,
    markAllAsRead,
  } = useInAppNotifications(
    {
      company_id: companyId,
      page_size: DEFAULT_NOTIFICATIONS_PAGE_SIZE,
      unread_only: filter === "unread",
    },
    Boolean(companyId),
  );

  const { isLive } = useNotificationsStream(companyId, Boolean(companyId));

  // Infinite scroll desde el backend (páginas de 5 en 5)
  useEffect(() => {
    if (!isOpen || !hasNextPage || isFetchingNextPage) return;

    const sentinel = sentinelRef.current;
    const root = scrollBodyRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && hasNextPage && !isFetchingNextPage) {
          void fetchNextPage();
        }
      },
      {
        root: root ?? null,
        rootMargin: "100px",
        threshold: 0.05,
      },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [
    isOpen,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    notifications.length,
  ]);

  const handleFilterChange = (next: FilterTab) => {
    setFilter(next);
    scrollBodyRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleItemClick = (item: InAppNotificationItem) => {
    if (!item.was_read) {
      markAsRead.mutate(item.notification_id);
    }

    if (item.path_redirect && item.path_redirect !== "/") {
      const cleanPath = item.path_redirect.startsWith("/")
        ? item.path_redirect
        : `/${item.path_redirect}`;
      const target =
        companyAlias && !cleanPath.startsWith(`/${companyAlias}`)
          ? `/${companyAlias}${cleanPath}`
          : cleanPath;
      closeNotifications();
      navigate(target);
    }
  };

  const handleOpenSettings = () => {
    closeNotifications();
    const target = companyAlias ? `/${companyAlias}/setting` : "/setting";
    navigate(target);
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={closeNotifications}
      title="Notificaciones"
      size="md"
      position="right"
      bodyRef={scrollBodyRef}
      bodyClassName="p-0"
      badge={
        <span
          title={
            isLive
              ? "Conectado en tiempo real (SSE)"
              : "Reconectando canal en tiempo real..."
          }
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-2 py-0.5 text-[10.5px] font-medium text-slate-500 dark:border-white/10 dark:text-slate-400"
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isLive ? "bg-emerald-400 animate-pulse" : "bg-amber-400"
            }`}
          />
          <span>{isLive ? "En vivo" : "Sincronizando"}</span>
        </span>
      }
      headerActions={
        unreadCount > 0 ? (
          <button
            type="button"
            onClick={() => markAllAsRead.mutate()}
            disabled={markAllAsRead.isPending}
            title="Marcar todas como leídas"
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[11.5px] font-medium text-blue-600 transition-colors hover:bg-blue-500/10 disabled:opacity-50 dark:text-blue-400"
          >
            <CheckCheck size={14} />
            <span className="hidden sm:inline">Marcar todas</span>
          </button>
        ) : null
      }
      subHeader={
        <div className="flex items-center gap-5">
          <button
            type="button"
            onClick={() => handleFilterChange("all")}
            className={`relative cursor-pointer pb-2.5 text-xs font-medium transition-colors ${
              filter === "all"
                ? "text-slate-900 dark:text-white"
                : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            <span>Todas</span>
            {filter === "all" && (
              <span className="absolute right-0 bottom-0 left-0 h-0.5 rounded-full bg-blue-500" />
            )}
          </button>

          <button
            type="button"
            onClick={() => handleFilterChange("unread")}
            className={`relative inline-flex cursor-pointer items-center gap-1.5 pb-2.5 text-xs font-medium transition-colors ${
              filter === "unread"
                ? "text-slate-900 dark:text-white"
                : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            <span>No leídas</span>
            {unreadCount > 0 && (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-blue-500/15 px-1.5 text-[10px] font-semibold text-blue-600 dark:bg-blue-500/20 dark:text-blue-400">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
            {filter === "unread" && (
              <span className="absolute right-0 bottom-0 left-0 h-0.5 rounded-full bg-blue-500" />
            )}
          </button>
        </div>
      }
      footer={
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] text-slate-400 dark:text-slate-500">
            {total > 0 ? `${notifications.length} de ${total}` : "Sin alertas"}
          </span>
          <button
            type="button"
            onClick={handleOpenSettings}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-[11.5px] font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-white"
          >
            <Settings size={13} />
            <span>Configurar alertas</span>
          </button>
        </div>
      }
    >
      {isLoading ? (
        <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-start gap-3.5 px-5 py-4">
              <div className="h-8 w-8 shrink-0 animate-pulse rounded-full bg-slate-200 dark:bg-white/[0.08]" />
              <div className="flex flex-1 flex-col gap-2">
                <div className="h-3 w-3/5 animate-pulse rounded bg-slate-200 dark:bg-white/[0.08]" />
                <div className="h-2.5 w-full animate-pulse rounded bg-slate-100 dark:bg-white/[0.05]" />
                <div className="h-2 w-1/4 animate-pulse rounded bg-slate-100 dark:bg-white/[0.05]" />
              </div>
            </div>
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <div className="flex h-full min-h-[300px] flex-col items-center justify-center gap-2.5 px-6 py-14 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-white/[0.05] dark:text-slate-500">
            <Bell size={19} strokeWidth={1.75} />
          </div>
          <p className="m-0! text-[13.5px] font-medium text-slate-800 dark:text-slate-200">
            {filter === "unread"
              ? "No tienes notificaciones sin leer"
              : "Bandeja vacía"}
          </p>
          <p className="m-0! max-w-[230px] text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {filter === "unread"
              ? "Estás al día con todas las novedades de tu empresa."
              : "Las aprobaciones, rechazos y comunicados aparecerán aquí al instante."}
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
          {notifications.map((item) => (
            <Notification
              key={item.notification_id}
              title={item.title}
              description={item.description}
              date={formatFullDateTime(item.created_at)}
              time={formatRelativeTime(item.created_at)}
              wasRead={item.was_read}
              imageUrl={item.image_url}
              category={inferVisualCategory(item)}
              onClick={() => handleItemClick(item)}
              onMarkRead={() => markAsRead.mutate(item.notification_id)}
            />
          ))}

          {/* Sentinel de Infinite Scroll (carga de 5 en 5 desde el backend) */}
          <div ref={sentinelRef} className="px-5 py-3">
            {isFetchingNextPage ? (
              <div className="flex items-center justify-center gap-2 py-1 text-xs text-slate-400 dark:text-slate-500">
                <Loader2 size={13} className="animate-spin" />
                <span>Cargando anteriores...</span>
              </div>
            ) : !hasNextPage &&
              notifications.length > DEFAULT_NOTIFICATIONS_PAGE_SIZE ? (
              <p className="m-0! py-1 text-center text-[11px] text-slate-400 dark:text-slate-500">
                Fin del historial
              </p>
            ) : null}
          </div>
        </div>
      )}
    </Drawer>
  );
};
