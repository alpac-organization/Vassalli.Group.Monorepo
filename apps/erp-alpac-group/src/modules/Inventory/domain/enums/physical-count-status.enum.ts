import type { EnumType } from "@app/shared/types/enum.type";

type PhysicalCountStatusEnumType = EnumType & {
   colorBadge: string;
};

export const PhysicalCountStatus = {
   Draft: {
      value: 1,
      label: "Borrador",
      colorBadge: "bg-slate-100 text-slate-800 border border-slate-200 dark:bg-slate-900/30 dark:text-slate-300 dark:border-slate-800",
   },
   InProgress: {
      value: 2,
      label: "En proceso",
      colorBadge: "bg-blue-100 text-blue-800 border border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800",
   },
   Completed: {
      value: 3,
      label: "Completado",
      colorBadge: "bg-green-100 text-green-800 border border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800",
   },
   Cancelled: {
      value: 4,
      label: "Cancelado",
      colorBadge: "bg-red-100 text-red-800 border border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800",
   },
} as const satisfies Record<string, PhysicalCountStatusEnumType>;

export type PhysicalCountStatusEnum = keyof typeof PhysicalCountStatus;
