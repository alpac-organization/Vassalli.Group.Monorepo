export type PhysicalCountTypeEnum = "Routine" | "Surprise";

export interface PhysicalCountTypeMeta {
   value: number;
   label: string;
   colorBadge: string;
}

export const PhysicalCountType: Record<PhysicalCountTypeEnum, PhysicalCountTypeMeta> = {
   Routine: {
      value: 1,
      label: "Rutinario",
      colorBadge:
         "bg-sky-100 text-sky-800 border border-sky-200 dark:bg-sky-900/30 dark:text-sky-300 dark:border-sky-800",
   },
   Surprise: {
      value: 2,
      label: "Sorpresivo",
      colorBadge:
         "bg-amber-100 text-amber-800 border border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800",
   },
} as const;

export const PHYSICAL_COUNT_TYPE_OPTIONS = (
   Object.keys(PhysicalCountType) as PhysicalCountTypeEnum[]
).map((key) => ({
   value: key,
   label: PhysicalCountType[key].label,
}));
