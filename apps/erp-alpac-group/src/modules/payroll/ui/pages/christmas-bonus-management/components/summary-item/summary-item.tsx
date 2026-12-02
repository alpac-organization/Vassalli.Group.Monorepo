type SummaryItemProps = {
  label: string;
  value: string;
  highlight?: boolean;
};

export const SummaryItem = ({
  label,
  value,
  highlight = false,
}: SummaryItemProps) => (
  <div className="min-w-0">
    <dt className="wrap-break-word text-[11px] font-semibold uppercase tracking-[0.06em] text-black dark:text-slate-400">
      {label}
    </dt>
    <dd
      className={`mt-1 text-[15px] leading-snug wrap-break-word [overflow-wrap:anywhere] ${
        highlight
          ? "font-bold text-emerald-700 dark:text-emerald-300"
          : "font-semibold text-slate-900 dark:text-white"
      }`}
    >
      {value}
    </dd>
  </div>
);
