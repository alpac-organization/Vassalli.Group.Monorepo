export type EntryType = "None" | "Buy" | "Return";

export interface EntryTypeValues {
  value: number;
  label: string;
  badgeColor: string;
}

export const EntryTypeEnum: Record<EntryType, EntryTypeValues> = {
  None: {
    value: 0,
    label: "Sin tipo",
    badgeColor: "bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
  },
  Buy: {
    value: 1,
    label: "Compra",
    badgeColor: "bg-green-100 text-green-800 border border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800",
  },
  Return: {
    value: 2,
    label: "Devolución",
    badgeColor: "bg-orange-100 text-orange-800 border border-orange-200 dark:bg-orange-900/30 dark:text-orange-300 dark:border-orange-800",
  },
};
