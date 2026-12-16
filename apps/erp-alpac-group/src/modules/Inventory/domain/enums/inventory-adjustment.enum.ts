export type InventoryAdjustmentReasonEnum =
   | "Damage"
   | "Shrinkage"
   | "PhysicalDifference";

export type InventoryAdjustmentStatusEnum =
   | "PendingReview"
   | "Approved"
   | "Rejected";

export interface EnumBadgeMeta {
   value: number;
   label: string;
   colorBadge: string;
}

export const InventoryAdjustmentReason: Record<
   InventoryAdjustmentReasonEnum,
   EnumBadgeMeta
> = {
   Damage: {
      value: 1,
      label: "Daño o pérdida",
      colorBadge:
         "bg-rose-100 text-rose-800 border border-rose-200 dark:bg-rose-900/30 dark:text-rose-300 dark:border-rose-800",
   },
   Shrinkage: {
      value: 2,
      label: "Merma",
      colorBadge:
         "bg-amber-100 text-amber-800 border border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800",
   },
   PhysicalDifference: {
      value: 3,
      label: "Diferencia física",
      colorBadge:
         "bg-indigo-100 text-indigo-800 border border-indigo-200 dark:bg-indigo-900/30 dark:text-indigo-300 dark:border-indigo-800",
   },
} as const;

export const InventoryAdjustmentStatus: Record<
   InventoryAdjustmentStatusEnum,
   EnumBadgeMeta
> = {
   PendingReview: {
      value: 1,
      label: "Pendiente de Gerencia",
      colorBadge:
         "bg-amber-100 text-amber-800 border border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800",
   },
   Approved: {
      value: 2,
      label: "Aprobado",
      colorBadge:
         "bg-emerald-100 text-emerald-800 border border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800",
   },
   Rejected: {
      value: 3,
      label: "Rechazado",
      colorBadge:
         "bg-red-100 text-red-800 border border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800",
   },
} as const;

export const INVENTORY_ADJUSTMENT_REASON_OPTIONS = (
   Object.keys(InventoryAdjustmentReason) as InventoryAdjustmentReasonEnum[]
).map((key) => ({
   value: key,
   label: InventoryAdjustmentReason[key].label,
}));

export const INVENTORY_ADJUSTMENT_STATUS_OPTIONS = (
   Object.keys(InventoryAdjustmentStatus) as InventoryAdjustmentStatusEnum[]
).map((key) => ({
   value: key,
   label: InventoryAdjustmentStatus[key].label,
}));
