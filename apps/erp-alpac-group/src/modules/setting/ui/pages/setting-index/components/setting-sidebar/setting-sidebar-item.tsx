import type { SettingSidebarItemProps } from "@app/modules/setting/ui/pages/setting-index/components/setting-sidebar/types/setting-sidebar.types";

export const SettingSidebarItem = ({ item, isSelectedItem, onSelectItem }: SettingSidebarItemProps) => {
  const Icon = item.icon;

  return (
    <button
      type="button"
      onClick={() => onSelectItem(item.id)}
      aria-current={isSelectedItem ? "page" : undefined}
      className={`group flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left transition-all duration-150 ${
        isSelectedItem
          ? "bg-blue-600 text-white shadow-sm shadow-blue-600/25"
          : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70"
      }`}
    >
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
          isSelectedItem
            ? "bg-white/15 text-white"
            : "bg-slate-100 text-slate-600 group-hover:bg-slate-200/80 dark:bg-slate-800 dark:text-slate-300 dark:group-hover:bg-slate-700/80"
        }`}
      >
        <Icon className="h-4.5 w-4.5" />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold leading-tight">
          {item.label}
        </span>
        {item.description && (
          <span
            className={`mt-0.5 block truncate text-[11px] leading-tight ${
              isSelectedItem
                ? "text-blue-100"
                : "text-slate-500 dark:text-slate-400"
            }`}
          >
            {item.description}
          </span>
        )}
      </span>
    </button>
  );
};
