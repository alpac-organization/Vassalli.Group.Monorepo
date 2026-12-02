import { ServicesTypeEnum } from "@app/modules/services/domain/enums/services-type.enum";

type Badge = { label: string; color: string };

const fallback: Badge = { label: "Sin tipo", color: "bg-slate-100 text-slate-700 border border-slate-200 dark:bg-neutral-800 dark:text-slate-200 dark:border-neutral-700" };

const map: Record<string, Badge> = {
  [ServicesTypeEnum.Warehouse.stringValue]: {
    label: ServicesTypeEnum.Warehouse.label,
    color: "bg-blue-100 text-blue-800 border border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800",
  },
  [ServicesTypeEnum.Agency.stringValue]: {
    label: ServicesTypeEnum.Agency.label,
    color: "bg-emerald-100 text-emerald-800 border border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800",
  },
};

export const getServiceTypeBadge = (value?: string | null): Badge => {
  if (!value) return fallback;
  return map[value] ?? { ...fallback, label: value };
};
