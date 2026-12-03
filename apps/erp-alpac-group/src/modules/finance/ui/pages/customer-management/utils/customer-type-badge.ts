import { ConstitutionEnum } from "@app/core/enums/constitution.enum";

type BadgeConfig = { label: string; color: string };

const COLORS: Record<string, string> = {
  Natural: "bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300",
  Juridical: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
};

export const getCustomerTypeBadge = (value?: string | null): BadgeConfig => {
  if (!value) return { label: "—", color: "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300" };
  const match = Object.values(ConstitutionEnum).find(
    (item) => item.stringValue === value || item.label === value,
  );
  const label = match?.label ?? value;
  const key = match?.stringValue ?? value;
  return { label, color: COLORS[key] ?? "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300" };
};