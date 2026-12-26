import { useMemo } from "react";
import { Dropdown } from "../../inputs/dropdown/dropdown";
import type { TabHeaderProps } from "./tabs-header.type";

function MobileTabSelect<T extends string>({
  tabs,
  activeTab,
  onTabChange,
}: Pick<TabHeaderProps<T>, "tabs" | "activeTab" | "onTabChange">) {
  const options = useMemo(
    () =>
      tabs.map((tab) => ({
        value: tab.id,
        label: tab.label,
        disabled: tab.disabled,
      })),
    [tabs],
  );

  return (
    <div className="w-full min-w-0">
      <Dropdown
        options={options}
        value={activeTab}
        onChange={(val) => {
          if (val !== undefined && val !== null) {
            onTabChange(val as T);
          }
        }}
        appearance="dark"
        valueClassName="text-black! dark:text-white!"
        className="w-full! rounded-md! text-[15px]! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600!"
      />
    </div>
  );
}

export const TabHeader = <T extends string>({
  tabs,
  activeTab,
  onTabChange,
  mobileMode = "select",
}: TabHeaderProps<T>) => {
  const useMobileTabs = mobileMode !== "tabs";
  return (
    <div className="w-full min-w-0">
      {useMobileTabs ? (
        <div className="sm:hidden">
          <MobileTabSelect
            tabs={tabs}
            activeTab={activeTab}
            onTabChange={onTabChange}
          />
        </div>
      ) : null}

      <div
        role="tablist"
        aria-label="Secciones del perfil"
        className={useMobileTabs
          ? "hidden min-w-0 border-b border-slate-600/40 sm:flex sm:flex-wrap sm:items-end sm:gap-x-4 sm:gap-y-0 sm:overflow-x-auto items-center"
          : "min-w-0 flex flex-wrap items-end gap-x-3 gap-y-2 overflow-x-auto border-b border-slate-600/40"
        }
      >
        {tabs.map((tab) => (
          <span
            key={tab.id}
            className={`${tab?.disabled ? "cursor-not-allowed" : undefined} touch-manipulation`}
          >
            <button
              type="button"
              role="tab"
              disabled={tab?.disabled ?? false}
              aria-selected={activeTab === tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`min-h-0 w-auto shrink-0 touch-manipulation whitespace-nowrap rounded-t-md border-b-2 px-3 py-3 text-left text-sm font-medium transition-colors duration-200 -mb-px disabled:pointer-events-none disabled:text-slate-600 disabled:hover:text-slate-600 ${activeTab === tab.id
                ? "border-blue-600 bg-transparent text-blue-400"
                : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
            >
              {tab.label}
            </button>
          </span>
        ))}
      </div>
    </div>
  );
};
