import { useMemo, useState } from "react";
import { AccountMenu, type AccountMenuItem } from "@alpac/design-system";
import { ArrowLeftRight, LogOut, Menu } from "lucide-react";
import { CompanySwitcherModal } from "@app/shared/components/company-switcher/company-switcher";
import { useMyProfile } from "@app/modules/setting/ui/hooks/useMyProfile";
import { useUserStore } from "@app/shared/stores/useUserStore";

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

  const { myProfileQuery } = useMyProfile();
  const { fullName, userName, email, pictureUrl, companyAlias, companyName } =
    useUserStore();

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

        <AccountMenu
          size="sm"
          name={displayName}
          subtitle={companyName || companyAlias || undefined}
          email={resolvedEmail || undefined}
          pictureUrl={resolvedPictureUrl}
          badgeLabel={companyName || companyAlias || undefined}
          items={accountMenuItems}
        />
      </header>

      <CompanySwitcherModal
        isOpen={companyModalOpen}
        onClose={() => setCompanyModalOpen(false)}
      />
    </>
  );
};
