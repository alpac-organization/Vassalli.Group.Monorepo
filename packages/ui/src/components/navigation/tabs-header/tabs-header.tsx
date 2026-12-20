import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import type { TabHeaderProps } from "./tabs-header.type";

function MobileTabSelect<T extends string>({
  tabs,
  activeTab,
  onTabChange,
  mobileMode = "select",
}: TabHeaderProps<T>) {
  const baseId = useId();
  const listboxId = `${baseId}-listbox`;
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);
  const [isOpen, setIsOpen] = useState(false);

  const activeLabel = tabs.find((t) => t.id === activeTab)?.label ?? "";

  useLayoutEffect(() => {
    if (wasOpenRef.current && !isOpen) {
      triggerRef.current?.focus();
    }
    wasOpenRef.current = isOpen;
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onDoc = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen]);

  const handlePick = (id: T) => {
    onTabChange(id);
    setIsOpen(false);
  };

  const useMobileTabs = mobileMode !== "tabs";
  return (
    <div ref={rootRef} className="relative w-full min-w-0">
      <button
        ref={triggerRef}
        id={`${baseId}-trigger`}
        type="button"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-haspopup="listbox"
        onClick={() => setIsOpen((o) => !o)}
        className={`flex h-11 w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-lg border bg-white dark:bg-[#1e2229] px-3 text-left text-sm font-medium text-slate-900 dark:text-slate-100 outline-none transition-all duration-300 ease-out hover:border-ui-border-hover focus-visible:border-blue-600 focus-visible:ring-2 focus-visible:ring-blue-600/25 ${isOpen
          ? "border-blue-600/60 ring-1 ring-blue-600/25"
          : "border-ui-border"
          }`}
      >
        <span className="min-w-0 flex-1 truncate">{activeLabel}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400 transition-transform duration-300 ease-out ${isOpen ? "rotate-180" : "rotate-0"
            }`}
          aria-hidden
        />
      </button>

      <ul
        id={listboxId}
        role="listbox"
        aria-labelledby={`${baseId}-label`}
        aria-hidden={!isOpen}
        className={`absolute left-0 right-0 top-full z-50 mt-2 max-h-60 origin-top overflow-auto rounded-xl border border-ui-border bg-white dark:bg-[#1b1e23] py-1 shadow-xl shadow-slate-900/10 dark:shadow-black/50 ring-1 ring-slate-900/5 dark:ring-white/5 transition-all duration-300 ease-out motion-reduce:transition-none ${isOpen
          ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
          : "pointer-events-none -translate-y-1.5 scale-[0.98] opacity-0"
          }`}
      >
        {tabs.map((tab) => {
          const selected = activeTab === tab.id;
          return (
            <li key={tab.id} role="presentation">
              <button
                type="button"
                role="option"
                aria-selected={selected}
                tabIndex={isOpen ? 0 : -1}
                onClick={() => handlePick(tab.id)}
                className={`flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left text-sm transition-colors duration-200 ease-out ${selected
                  ? "bg-blue-50 font-medium text-blue-600 dark:bg-blue-600/15 dark:text-blue-400"
                  : "text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-white/5 dark:hover:text-white"
                  }`}
              >
                <span className="min-w-0 flex-1 truncate">{tab.label}</span>
                {selected ? (
                  <Check
                    className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400"
                    aria-hidden
                  />
                ) : null}
              </button>
            </li>
          );
        })}
      </ul>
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
          ? "hidden min-w-0 border-b border-ui-border sm:flex sm:flex-wrap sm:items-end sm:gap-x-4 sm:gap-y-0 items-center"
          : "min-w-0 flex flex-wrap items-end gap-x-3 gap-y-2 border-b border-ui-border"
        }
      >
        {tabs.map((tab) => (
          <span
            key={tab.id}
            className={`${tab?.disabled ? "cursor-not-allowed" : ""} touch-manipulation`}
          >
            <button
              type="button"
              role="tab"
              disabled={tab?.disabled ?? false}
              aria-selected={activeTab === tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`min-h-0 w-auto shrink-0 touch-manipulation whitespace-nowrap rounded-t-md border-b-2 px-3 py-3 text-left text-sm font-medium transition-colors duration-200 -mb-px disabled:pointer-events-none disabled:text-slate-400 dark:disabled:text-slate-600 disabled:hover:text-slate-400 dark:disabled:hover:text-slate-600 ${activeTab === tab.id
                ? "border-blue-600 bg-transparent text-blue-600 dark:text-blue-400"
                : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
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
