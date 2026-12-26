import { useNavigate } from "react-router-dom";
import { Drawer } from "@alpac/design-system";
import { useNotificationSidebarStore } from "@app/shared/stores/useNotificationSidebarStore";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { Notification } from "@app/shared/components/notification/notification/notification";
import {
   useInAppNotifications,
   useNotificationsStream,
} from "@app/modules/dashboard/ui/hooks/useInAppNotifications";
import type { InAppNotificationItem } from "@app/modules/dashboard/domain/ApiContract/Responses/in-app-notification.response";

const formatDate = (iso: string) => {
   const date = new Date(iso);
   if (Number.isNaN(date.getTime())) return "";
   return date.toLocaleDateString("es-NI", {
      day: "2-digit",
      month: "short",
      year: "numeric",
   });
};

const formatTime = (iso: string) => {
   const date = new Date(iso);
   if (Number.isNaN(date.getTime())) return "";
   return date.toLocaleTimeString("es-NI", {
      hour: "2-digit",
      minute: "2-digit",
   });
};

export const NotificationSidebar = () => {
   const navigate = useNavigate();
   const { isOpen, closeNotifications } = useNotificationSidebarStore();
   const companyId = useUserStore((state) => state.companyId);
   const companyAlias = useUserStore((state) => state.companyAlias);

   const {
      notifications,
      unreadCount,
      isLoading,
      markAsRead,
      markAllAsRead,
   } = useInAppNotifications(
      { company_id: companyId, page: 1, page_size: 30 },
      Boolean(companyId),
   );

   useNotificationsStream(companyId, Boolean(companyId));

   const handleItemClick = (item: InAppNotificationItem) => {
      if (!item.was_read) {
         markAsRead.mutate(item.notification_id);
      }

      if (item.path_redirect) {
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

   return (
      <Drawer
         isOpen={isOpen}
         onClose={closeNotifications}
         title={unreadCount > 0 ? `Notificaciones (${unreadCount})` : "Notificaciones"}
         position="right"
      >
         <div className="flex flex-col">
            {unreadCount > 0 && (
               <div className="flex justify-end mb-3">
                  <button
                     type="button"
                     onClick={() => markAllAsRead.mutate()}
                     disabled={markAllAsRead.isPending}
                     className="text-xs font-medium text-blue-500 hover:text-blue-400 disabled:opacity-50 cursor-pointer"
                  >
                     Marcar todas como leídas
                  </button>
               </div>
            )}

            {isLoading ? (
               <p className="text-xs text-slate-400 text-center py-8">
                  Cargando notificaciones...
               </p>
            ) : notifications.length === 0 ? (
               <p className="text-xs text-slate-400 text-center py-8">
                  No tienes notificaciones por el momento.
               </p>
            ) : (
               notifications.map((item) => (
                  <Notification
                     key={item.notification_id}
                     title={item.title}
                     description={item.description}
                     date={formatDate(item.created_at)}
                     time={formatTime(item.created_at)}
                     wasRead={item.was_read}
                     onClick={() => handleItemClick(item)}
                  />
               ))
            )}
         </div>
      </Drawer>
   );
};