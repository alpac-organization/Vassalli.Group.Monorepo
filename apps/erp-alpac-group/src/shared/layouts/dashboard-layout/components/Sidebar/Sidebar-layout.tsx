import { LayoutDashboard, X } from "lucide-react";
import type { SidebarConfig } from "@app/shared/layouts/dashboard-layout/components/Sidebar/types/sidebar.types";
import { SidebarItem } from "@app/shared/layouts/dashboard-layout/components/Sidebar/SidebarItem";
import { SantaHatBadge } from "@app/shared/components/santa-hat-badge/santa-hat-badge";

export default function Sidebarlayout({
  logoUrl,
  nameCompany,
  items,
  isOpen,
  setIsOpen,
}: SidebarConfig) {
  const mainItems = items.filter((item) => !item.isFooter);
  const footerItems = items.filter((item) => item.isFooter);

  return (
    <aside
      className={`bg-white dark:bg-[#272b34] border-r border-ui-border shadow-[1px_0_3px_rgba(15,23,42,0.04)] dark:shadow-none flex flex-col transition-all duration-300 ease-in-out z-50 h-screen shrink-0 fixed xl:relative top-0 left-0
        ${isOpen ? "translate-x-0 w-65" : "-translate-x-full xl:translate-x-0 xl:w-20"}
      `}
    >
      <header className="shrink-0 w-full h-16 border-b border-ui-border px-5 flex items-center">
        <div className="flex w-full items-center justify-between">
          <div className="flex items-center min-w-0">
            <div className="relative shrink-0">
              <img
                src={logoUrl}
                alt={nameCompany}
                className="h-8 w-8 rounded-lg"
              />
              <SantaHatBadge className="-top-3.5 -right-2 h-6 w-6 rotate-[36deg]" />
            </div>
            <span
              className={`ml-3 text-sm font-bold text-slate-900 dark:text-white whitespace-nowrap overflow-hidden transition-all duration-300 ${
                isOpen ? "opacity-100 w-auto" : "opacity-0 w-0"
              }`}
            >
              {nameCompany}
            </span>
          </div>

          {isOpen && (
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="xl:hidden shrink-0 p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white rounded-lg cursor-pointer dark:hover:bg-neutral-800"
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

      {footerItems.length > 0 && (
        <footer className="shrink-0 border-t border-ui-border py-3 space-y-2">
          {footerItems.map((item) => (
            <SidebarItem
              key={item.id}
              item={item}
              isOpen={isOpen}
              setIsOpen={setIsOpen}
            />
          ))}
        </footer>
      )}
    </aside>
  );
}
