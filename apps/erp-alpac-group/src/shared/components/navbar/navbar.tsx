import { useMemo, useState } from "react";
import {
  AccountMenu,
  type AccountMenuItem,
  ButtonRounded,
} from "@alpac/design-system";
import { ArrowLeftRight, Bell, LogOut, Settings } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useNotification } from "@app/shared/hooks/useNotifications";
import { CookieStorageAdapter } from "@app/core/adapters/cookie-storage-adapter";
import { useNotificationSidebarStore } from "@app/shared/stores/useNotificationSidebarStore";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useMyProfile } from "@app/modules/setting/ui/hooks/useMyProfile";
import {
  DEFAULT_NOTIFICATIONS_PAGE_SIZE,
  useInAppNotifications,
  useNotificationsStream,
} from "@app/modules/dashboard/ui/hooks/useInAppNotifications";
import { NotificationPermissionBanner } from "../notification/notification-banner/notification-banner";
import { CompanySwitcherModal } from "@app/shared/components/company-switcher/company-switcher";
import type { NavbarProps } from "./navbar.types";

export const Navbar = function ({
  user_name,
  email,
  urlImage,
  onLogout,
  isSettingPage,
}: NavbarProps) {
  const navigate = useNavigate();
  const [companyModalOpen, setCompanyModalOpen] = useState(false);

  const { openNotifications } = useNotificationSidebarStore();
  const { permissionGranted, requestPermission, isLoading } = useNotification();
  const { myProfileQuery } = useMyProfile();
  const { fullName, pictureUrl, companyId, companyAlias, companyName } =
    useUserStore();
  const { unreadCount } = useInAppNotifications(
    { company_id: companyId, page_size: DEFAULT_NOTIFICATIONS_PAGE_SIZE },
    Boolean(companyId),
  );
  useNotificationsStream(companyId, Boolean(companyId));

  const resolvedPictureUrl =
    myProfileQuery.data?.picture_url || pictureUrl || undefined;
  const displayName =
    myProfileQuery.data?.full_name?.trim() || fullName?.trim() || user_name;
  const resolvedEmail = myProfileQuery.data?.email?.trim() || email;

  const handleSettingsClick = () => {
    const alias = CookieStorageAdapter.getCompanyAlias();
    if (!alias) return;
    navigate(`/${alias}/setting`, { replace: true });
  };

  const settingsIcon = (
    <Settings
      className="text-[#F3F3F3] group-hover:text-white transition-colors max-md:text-black"
      size={18}
    />
  );

  const accountMenuItems = useMemo<AccountMenuItem[]>(() => {
    const items: AccountMenuItem[] = [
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
    ];

    if (!isSettingPage) {
      items.push({
        id: "settings-mobile",
        label: "Configuración",
        icon: (
          <Settings size={16} className="text-slate-500 dark:text-slate-400" />
        ),
        onClick: handleSettingsClick,
        className: "md:hidden",
      });
    }

    items.push({
      id: "logout",
      label: "Cerrar sesión",
      icon: <LogOut size={16} />,
      variant: "danger",
      dividerBefore: true,
      onClick: onLogout,
    });

    return items;
  }, [isSettingPage, onLogout]);

  return (
    <>
      <nav className="dark:bg-[#272b34] h-24 md:h-28 border-b border-slate-600 flex items-center px-4 border-t relative z-30">
        <div className="container max-w-330 flex h-full justify-between items-center m-auto gap-3">
          {/* Logo area */}
          <div className="shrink-0 flex items-center">
            <img
              className="h-18 md:h-20 object-contain"
              src={urlImage}
              alt="logo"
            />
          </div>

          {/* Right side actions */}
          <div className="flex items-center gap-3 md:gap-4">
            <AccountMenu
              name={displayName}
              subtitle={companyName || companyAlias || resolvedEmail}
              email={resolvedEmail}
              pictureUrl={resolvedPictureUrl}
              badgeLabel={companyName || companyAlias || undefined}
              items={accountMenuItems}
            />

            <div className="relative">
              <ButtonRounded
                hasIcon
                icon={Bell}
                className="md:w-17! focus:ring-[#286fe0]! focus:ring-offset-[#1568ed]! hover:bg-alpac-primary-500! hover:border-alpac-primary-500!"
                onClick={openNotifications}
              />
              {unreadCount > 0 && (
                <span className="pointer-events-none absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white shadow">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </div>

            {!isSettingPage && (
              <ButtonRounded
                hasIcon
                icon={settingsIcon}
                className="hidden md:flex md:w-17! focus:ring-[#286fe0]! focus:ring-offset-[#1568ed]! hover:bg-alpac-primary-500! hover:border-alpac-primary-500!"
                onClick={handleSettingsClick}
              />
            )}
          </div>
        </div>
      </nav>

      <CompanySwitcherModal
        isOpen={companyModalOpen}
        onClose={() => setCompanyModalOpen(false)}
      />

      <NotificationPermissionBanner
        permissionGranted={permissionGranted}
        requestPermission={requestPermission}
        isLoading={isLoading}
      />

      {!isSettingPage && (
        <div className="md:hidden fixed bottom-20 right-3 z-50">
          <ButtonRounded
            hasIcon
            icon={settingsIcon}
            className="h-12! w-12! min-w-12! p-0! rounded-full! bg-white! text-black shadow-md focus:ring-[#286fe0]! focus:ring-offset-[#1568ed]! hover:bg-alpac-primary-500! hover:border-alpac-primary-500!"
            onClick={handleSettingsClick}
          />
        </div>
      )}
    </>
  );
};
