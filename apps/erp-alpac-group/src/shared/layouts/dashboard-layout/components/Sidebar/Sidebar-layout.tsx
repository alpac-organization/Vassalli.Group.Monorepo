import { useEffect, useState } from "react";
import { LayoutDashboard, Settings, X } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { CookieStorageAdapter } from "@app/core/adapters/cookie-storage-adapter";
import type { SidebarConfig } from "@app/shared/layouts/dashboard-layout/components/Sidebar/types/sidebar.types";
import { SidebarItem } from "@app/shared/layouts/dashboard-layout/components/Sidebar/SidebarItem";
import { SantaHatBadge } from "@app/shared/components/santa-hat-badge/santa-hat-badge";
import { useUserStore } from "@app/shared/stores/useUserStore";

function getUserInitials(name?: string | null): string {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "US";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0]}${parts[parts.length - 1]![0]}`.toUpperCase();
}

export default function Sidebarlayout({
  logoUrl,
  nameCompany,
  items,
  isOpen,
  setIsOpen,
}: SidebarConfig) {
  const navigate = useNavigate();
  const { alias_company } = useParams<{ alias_company: string }>();
  const { fullName, userName, email, pictureUrl, companyAlias } = useUserStore();
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    setAvatarFailed(false);
  }, [pictureUrl]);

  const mainItems = items.filter((item) => !item.isFooter);
  const footerItems = items.filter((item) => item.isFooter);

  const displayName = fullName?.trim() || userName?.trim() || "Usuario";
  const displaySubtitle = email?.trim() || (userName ? `@${userName}` : "");
  const showAvatarImage = Boolean(pictureUrl?.trim()) && !avatarFailed;

  const handleOpenSettings = () => {
    const alias = alias_company || companyAlias || CookieStorageAdapter.getCompanyAlias();
    if (!alias) return;
    if (window.innerWidth < 1280) {
      setIsOpen(false);
    }
    navigate(`/${alias}/setting`);
  };

  return (
    <aside
      className={`dark:bg-[#272b34] border-r border-neutral-700 flex flex-col transition-all duration-300 ease-in-out z-50 h-screen shrink-0 fixed xl:relative top-0 left-0
        ${isOpen ? "translate-x-0 w-65" : "-translate-x-full xl:translate-x-0 xl:w-20"}
      `}
    >
      <header className="shrink-0 w-full h-16 border-b border-neutral-700 px-5 flex items-center">
        <div className="flex w-full items-center justify-between gap-2">
          <div className="flex items-center min-w-0" title={nameCompany}>
            <div className="relative shrink-0">
              <img
                src={logoUrl}
                alt={nameCompany}
                className="h-8 w-8 rounded-lg"
              />
              <SantaHatBadge className="-top-3.5 -right-2 h-6 w-6 rotate-[36deg]" />
            </div>
            <div
              className={`ml-3 min-w-0 overflow-hidden transition-all duration-300 ${
                isOpen ? "opacity-100 w-auto" : "opacity-0 w-0"
              }`}
            >
              <span className="block truncate text-sm font-bold text-slate-900 dark:text-white">
                {nameCompany}
              </span>
            </div>
          </div>

          {isOpen && (
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="xl:hidden shrink-0 p-2 hover:text-white rounded-lg cursor-pointer hover:bg-neutral-800"
            >
              <X size={20} />
            </button>
          )}
        </div>
      </header>

      <div className="scrollbar-dashboard flex min-h-0 flex-1 flex-col py-5 overflow-y-auto">
        <SidebarItem
          item={{
            icon: LayoutDashboard,
            path: "dashboard",
            label: "Dashboard",
            isFooter: false,
            id: "0",
          }}
          isOpen={isOpen}
          setIsOpen={setIsOpen}
        />

        {mainItems.map((item) => (
          <SidebarItem
            key={item.id}
            item={item}
            isOpen={isOpen}
            setIsOpen={setIsOpen}
          />
        ))}
      </div>

      {/* Footer compacto: links de pie (si hay) + usuario activo */}
      <footer className="shrink-0 border-t border-neutral-700">
        {footerItems.length > 0 && (
          <div className="py-2 space-y-1">
            {footerItems.map((item) => (
              <SidebarItem
                key={item.id}
                item={item}
                isOpen={isOpen}
                setIsOpen={setIsOpen}
              />
            ))}
          </div>
        )}

        <div className={`px-2.5 py-2 ${footerItems.length > 0 ? "border-t border-neutral-700/60" : ""}`}>
          <button
            type="button"
            onClick={handleOpenSettings}
            title={`Ir a configuración · ${displayName}${displaySubtitle ? ` (${displaySubtitle})` : ""}`}
            className={`group flex w-full cursor-pointer items-center rounded-lg border-0! bg-transparent! px-2! py-1.5! text-left transition-colors hover:bg-slate-200/60 dark:hover:bg-white/[0.06] ${
              isOpen ? "gap-2.5" : "justify-center"
            }`}
          >
            <div className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-[11px] font-bold text-white ring-1 ring-white/15">
              {showAvatarImage ? (
                <img
                  key={pictureUrl}
                  src={pictureUrl}
                  alt={displayName}
                  onError={() => setAvatarFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span>{getUserInitials(displayName)}</span>
              )}
            </div>

            {isOpen && (
              <>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5 leading-none">
                  <span className="block truncate text-xs font-semibold leading-tight text-slate-900 dark:text-white">
                    {displayName}
                  </span>
                  {displaySubtitle && (
                    <span className="block truncate text-[11px] leading-tight text-slate-500 dark:text-slate-400">
                      {displaySubtitle}
                    </span>
                  )}
                </div>
                <Settings
                  size={15}
                  className="shrink-0 text-slate-400 transition-colors group-hover:text-slate-700 dark:text-slate-400 dark:group-hover:text-white"
                />
              </>
            )}
          </button>
        </div>
      </footer>
    </aside>
  );
}
