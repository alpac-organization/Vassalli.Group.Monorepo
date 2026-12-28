import {
  AlertTriangle,
  Bell,
  CalendarClock,
  Check,
  CheckCircle2,
  Megaphone,
  XCircle,
} from "lucide-react";
import type {
  NotificationProps,
  NotificationVisualCategory,
} from "@app/shared/components/notification/notification/notification.type";

const CATEGORY_STYLES: Record<
  NotificationVisualCategory,
  {
    icon: typeof Bell;
    iconClass: string;
  }
> = {
  approved: {
    icon: CheckCircle2,
    iconClass:
      "bg-emerald-500/12 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400",
  },
  rejected: {
    icon: XCircle,
    iconClass:
      "bg-rose-500/12 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400",
  },
  warning: {
    icon: AlertTriangle,
    iconClass:
      "bg-amber-500/12 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400",
  },
  broadcast: {
    icon: Megaphone,
    iconClass:
      "bg-indigo-500/12 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400",
  },
  reminder: {
    icon: CalendarClock,
    iconClass:
      "bg-sky-500/12 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400",
  },
  default: {
    icon: Bell,
    iconClass:
      "bg-blue-500/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400",
  },
};

export const Notification = ({
  title,
  description,
  date,
  time,
  wasRead = true,
  imageUrl,
  category = "default",
  onClick,
  onMarkRead,
}: NotificationProps) => {
  const { icon: CategoryIcon, iconClass } =
    CATEGORY_STYLES[category] ?? CATEGORY_STYLES.default;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick?.();
        }
      }}
      className={`group relative flex w-full cursor-pointer items-start gap-3 px-4 py-3 text-left transition-colors duration-150 outline-none focus-visible:bg-slate-100/80 sm:gap-3.5 sm:px-5 sm:py-3.5 dark:focus-visible:bg-white/[0.04] ${
        wasRead
          ? "bg-transparent hover:bg-slate-50 dark:hover:bg-white/[0.03]"
          : "bg-blue-500/[0.04] hover:bg-blue-500/[0.07] dark:bg-white/[0.03] dark:hover:bg-white/[0.055]"
      }`}
    >
      <div
        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full sm:h-8 sm:w-8 ${iconClass}`}
      >
        <CategoryIcon size={14} strokeWidth={1.85} />
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex items-center justify-between gap-2">
          <p
            className={`m-0! truncate text-[12.5px] leading-snug sm:text-[13px] ${
              wasRead
                ? "font-normal text-slate-700 sm:font-medium dark:text-slate-300"
                : "font-medium text-slate-900 sm:font-semibold dark:text-white"
            }`}
          >
            {title}
          </p>

          <div className="flex shrink-0 items-center gap-2">
            <span className="whitespace-nowrap text-[10.5px] font-normal text-slate-400 sm:text-[11px] dark:text-slate-500">
              {time}
            </span>
            {!wasRead && (
              <span
                aria-label="Sin leer"
                className="h-2 w-2 shrink-0 rounded-full bg-blue-500 dark:bg-blue-400"
              />
            )}
          </div>
        </div>

        <p
          className={`m-0! line-clamp-2 break-words text-[11.5px] font-normal leading-relaxed sm:text-[12px] ${
            wasRead
              ? "text-slate-500 dark:text-slate-400/80"
              : "text-slate-600 dark:text-slate-300/90"
          }`}
        >
          {description}
        </p>

        {imageUrl && (
          <div className="mt-2 overflow-hidden rounded-lg border border-slate-200/70 dark:border-white/10">
            <img
              src={imageUrl}
              alt={title}
              loading="lazy"
              className="h-24 w-full object-cover"
            />
          </div>
        )}

        <div className="mt-1 flex items-center justify-between gap-2">
          <span className="text-[10.5px] text-slate-400 dark:text-slate-500">
            {date}
          </span>

          {!wasRead && onMarkRead && (
            <button
              type="button"
              title="Marcar como leída"
              onClick={(e) => {
                e.stopPropagation();
                onMarkRead();
              }}
              className="inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 text-[10.5px] font-medium text-slate-500 opacity-100 transition-all hover:bg-slate-200/70 hover:text-slate-900 sm:opacity-0 sm:group-hover:opacity-100 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <Check size={11} />
              <span>Marcar leída</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
