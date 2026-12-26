import { Fragment, useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Avatar } from "../../avatar";
import type { AccountMenuProps } from "./account-menu.type";

export function AccountMenu({
  name,
  subtitle,
  pictureUrl,
  items,
  size = "md",
  triggerClassName = "",
  menuClassName = "",
}: AccountMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const isCompact = size === "sm";

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`flex items-center gap-2.5 rounded-full border border-slate-300/80 bg-transparent text-left transition-colors hover:border-alpac-primary-500 hover:bg-slate-100/80 dark:border-slate-600 dark:hover:border-alpac-primary-400 dark:hover:bg-white/5 cursor-pointer ${
          isCompact ? "py-1 pl-1.5 pr-3" : "py-1.5 pl-1.5 pr-3.5"
        } ${triggerClassName}`}
      >
        <Avatar label={name || "U"} pictureUrl={pictureUrl} hasLabel={false} />
        <div className="hidden sm:flex flex-col min-w-0">
          <span
            className={`whitespace-nowrap font-semibold leading-tight text-slate-900 dark:text-white ${
              isCompact ? "text-xs" : "text-sm"
            }`}
          >
            {name}
          </span>
          {subtitle ? (
            <span className="whitespace-nowrap text-[11px] leading-tight text-slate-500 dark:text-slate-400">
              {subtitle}
            </span>
          ) : null}
        </div>
        <ChevronDown
          size={15}
          className={`shrink-0 text-slate-500 dark:text-slate-400 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen ? (
        <div
          className={`absolute right-0 mt-2.5 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-neutral-700 dark:bg-[#272b34] z-50 ${menuClassName}`}
        >
          {items.map((item, idx) => {
            const isDanger = item.variant === "danger";
            return (
              <Fragment key={item.id ?? `${item.label}-${idx}`}>
                {item.dividerBefore ? (
                  <hr className="my-1.5 border-slate-200 dark:border-neutral-700" />
                ) : null}
                <button
                  type="button"
                  disabled={item.disabled}
                  onClick={() => {
                    setIsOpen(false);
                    item.onClick();
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors disabled:opacity-50 cursor-pointer ${
                    isDanger
                      ? "text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/30"
                      : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/5"
                  } ${item.className ?? ""}`}
                >
                  {item.icon ? (
                    <span className="shrink-0">{item.icon}</span>
                  ) : null}
                  <span className="truncate">{item.label}</span>
                </button>
              </Fragment>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
