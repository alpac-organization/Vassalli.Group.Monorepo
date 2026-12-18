import type { SettingSidebarProps } from "@app/modules/setting/ui/pages/setting-index/components/setting-sidebar/types/setting-sidebar.types";
import { SettingSidebarItem } from "@app/modules/setting/ui/pages/setting-index/components/setting-sidebar/setting-sidebar-item";

export const SettingSidebar = ({ items = [], selectedItemId, onSelectItem }: SettingSidebarProps) => {
  return (
    <>
      {/* Mobile / Tablet horizontal pill tabs */}
      <nav
        aria-label="Secciones de configuración"
        className="flex w-full gap-2 overflow-x-auto pb-1 lg:hidden"
      >
        {items.map((item) => {
          const Icon = item.icon;
          const isSelected = selectedItemId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectItem(item.id)}
              aria-current={isSelected ? "page" : undefined}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition-all ${
                isSelected
                  ? "bg-blue-600 text-white shadow-sm shadow-blue-600/25"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700/80 dark:bg-[#22262f] dark:text-slate-300 dark:hover:bg-slate-800/80"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Desktop vertical navigation rail */}
      <nav
        aria-label="Secciones de configuración"
        className="hidden w-64 shrink-0 flex-col gap-1.5 self-start rounded-2xl border border-slate-200/90 bg-white p-2.5 shadow-sm dark:border-slate-700/70 dark:bg-[#22262f] lg:flex"
      >
        {items.map((item) => (
          <SettingSidebarItem
            key={item.id}
            item={item}
            onSelectItem={onSelectItem}
            isSelectedItem={selectedItemId === item.id}
          />
        ))}
      </nav>
    </>
  );
};
