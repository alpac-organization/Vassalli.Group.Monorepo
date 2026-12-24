export type InventoryAdjustmentReasonEnum =
   | "Damage"
   | "Shrinkage"
   | "PhysicalDifference"
   | "HandlingDispatch";

export type InventoryAdjustmentDeductibleTypeEnum =
   | "Collaborator"
   | "Company"
   | "ThirdParty";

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
      label: "Daño / Deterioro / Obsolescencia",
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
      label: "Diferencia en inventario físico",
      colorBadge:
         "bg-indigo-100 text-indigo-800 border border-indigo-200 dark:bg-indigo-900/30 dark:text-indigo-300 dark:border-indigo-800",
   },
   HandlingDispatch: {
      value: 4,
      label: "Manejo / Despacho de inventario",
      colorBadge:
         "bg-orange-100 text-orange-800 border border-orange-200 dark:bg-orange-900/30 dark:text-orange-300 dark:border-orange-800",
   },
} as const;

export const InventoryAdjustmentDeductibleType: Record<
   InventoryAdjustmentDeductibleTypeEnum,
   EnumBadgeMeta
> = {
   Collaborator: {
      value: 1,
      label: "Deducible colaborador",
      colorBadge:
         "bg-rose-100 text-rose-800 border border-rose-200 dark:bg-rose-900/30 dark:text-rose-300 dark:border-rose-800",
   },
   Company: {
      value: 2,
      label: "Deducible empresa",
      colorBadge:
         "bg-sky-100 text-sky-800 border border-sky-200 dark:bg-sky-900/30 dark:text-sky-300 dark:border-sky-800",
   },
   ThirdParty: {
      value: 3,
      label: "Deducible terceros",
      colorBadge:
         "bg-violet-100 text-violet-800 border border-violet-200 dark:bg-violet-900/30 dark:text-violet-300 dark:border-violet-800",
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

export const reasonRequiresDeductible = (
   reason?: InventoryAdjustmentReasonEnum | string | null,
): boolean => reason === "Damage" || reason === "HandlingDispatch";

export const INVENTORY_ADJUSTMENT_REASON_OPTIONS = (
   Object.keys(InventoryAdjustmentReason) as InventoryAdjustmentReasonEnum[]
).map((key) => ({
   value: key,
   label: InventoryAdjustmentReason[key].label,
}));

export const INVENTORY_ADJUSTMENT_DEDUCTIBLE_OPTIONS = (
   Object.keys(InventoryAdjustmentDeductibleType) as InventoryAdjustmentDeductibleTypeEnum[]
).map((key) => ({
   value: key,
   label:
      key === "Collaborator"
         ? `${InventoryAdjustmentDeductibleType[key].label} (Deshabilitado)`
         : InventoryAdjustmentDeductibleType[key].label,
   disabled: key === "Collaborator",
}));

export const INVENTORY_ADJUSTMENT_STATUS_OPTIONS = (
   Object.keys(InventoryAdjustmentStatus) as InventoryAdjustmentStatusEnum[]
).map((key) => ({
   value: key,
   label: InventoryAdjustmentStatus[key].label,
}));
