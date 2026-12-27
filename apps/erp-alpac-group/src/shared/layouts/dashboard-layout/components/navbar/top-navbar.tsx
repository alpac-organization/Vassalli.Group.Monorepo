import { useMemo, useState } from "react";
import { AccountMenu, type AccountMenuItem } from "@alpac/design-system";
import { ArrowLeftRight, Bell, LogOut, Menu } from "lucide-react";
import { CompanySwitcherModal } from "@app/shared/components/company-switcher/company-switcher";
import { useMyProfile } from "@app/modules/setting/ui/hooks/useMyProfile";
import {
  DEFAULT_NOTIFICATIONS_PAGE_SIZE,
  useInAppNotifications,
  useNotificationsStream,
} from "@app/modules/dashboard/ui/hooks/useInAppNotifications";
import { useNotificationSidebarStore } from "@app/shared/stores/useNotificationSidebarStore";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useNotification } from "@app/shared/hooks/useNotifications";
import { NotificationPermissionBanner } from "@app/shared/components/notification/notification-banner/notification-banner";

interface TopNavbarProps {
  isOpen: boolean;
  setIsOpen: (value: boolean) => void;
  onLogout: () => void;
  isLoadingLogout: boolean;
}

export const TopNavbar = ({
  isOpen,
  setIsOpen,
  onLogout,
  isLoadingLogout,
}: TopNavbarProps) => {
  const [companyModalOpen, setCompanyModalOpen] = useState(false);

  const { openNotifications } = useNotificationSidebarStore();
  const { permissionGranted, requestPermission, isLoading } = useNotification();
  const { myProfileQuery } = useMyProfile();
  const {
    fullName,
    userName,
    email,
    pictureUrl,
    companyId,
    companyAlias,
    companyName,
  } = useUserStore();

  const { unreadCount } = useInAppNotifications(
    { company_id: companyId, page_size: DEFAULT_NOTIFICATIONS_PAGE_SIZE },
    Boolean(companyId),
  );
  useNotificationsStream(companyId, Boolean(companyId));

  const resolvedPictureUrl =
    myProfileQuery.data?.picture_url || pictureUrl || undefined;
  const displayName =
    myProfileQuery.data?.full_name?.trim() ||
    fullName?.trim() ||
    userName ||
    "Mi cuenta";
  const resolvedEmail = myProfileQuery.data?.email?.trim() || email;

  const accountMenuItems = useMemo<AccountMenuItem[]>(
    () => [
      {
        id: "switch-company",
        label: "Cambiar empresa",
        icon: (
          <ArrowLeftRight
            size={16}
            className="text-alpac-primary-600 dark:text-alpac-primary-400"
          />
        ),
        onClick: () => setCompanyModalOpen(true),
      },
      {
        id: "logout",
        label: isLoadingLogout ? "Cerrando sesión..." : "Cerrar sesión",
        icon: <LogOut size={16} />,
        variant: "danger",
        dividerBefore: true,
        disabled: isLoadingLogout,
        onClick: onLogout,
      },
    ],
    [isLoadingLogout, onLogout],
  );

  return (
    <>
      <header className="h-16 dark:bg-[#272b34] border-b border-slate-200 dark:border-neutral-700 flex items-center justify-between px-4 sm:px-6 shrink-0 z-30 relative">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 cursor-pointer hover:bg-slate-100 dark:hover:bg-neutral-800 text-slate-700 dark:text-white rounded-lg transition-colors"
          >
            <Menu />
          </button>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <AccountMenu
            size="sm"
            name={displayName}
            subtitle={companyName || companyAlias || undefined}
            email={resolvedEmail || undefined}
            pictureUrl={resolvedPictureUrl}
            badgeLabel={companyName || companyAlias || undefined}
            items={accountMenuItems}
          />

          <button
            type="button"
            onClick={openNotifications}
            aria-label="Abrir notificaciones"
            className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-300 text-slate-700 transition-colors hover:border-alpac-primary-500 hover:bg-alpac-primary-500 hover:text-white dark:border-slate-600 dark:text-slate-200 dark:hover:border-alpac-primary-500 dark:hover:bg-alpac-primary-500 dark:hover:text-white"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="pointer-events-none absolute -top-1 -right-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white shadow">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>
        </div>
      </header>

      <CompanySwitcherModal
        isOpen={companyModalOpen}
        onClose={() => setCompanyModalOpen(false)}
      />

      <NotificationPermissionBanner
        permissionGranted={permissionGranted}
        requestPermission={requestPermission}
        isLoading={isLoading}
      />
    </>
  );
};
