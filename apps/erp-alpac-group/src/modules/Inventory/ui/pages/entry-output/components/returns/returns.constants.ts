import type {
  InventoryReturnReason,
  InventoryReturnResolutionType,
  InventoryReturnStatus,
} from "@app/modules/Inventory/domain/api-contract/requests/inventory-returns.request";

export const MAX_RETURN_EVIDENCE_IMAGES = 5;

export interface ReturnsFiltersValues {
  branch_id?: string;
  work_area_id?: string;
  code: string;
  output_code: string;
  reason: InventoryReturnReason | "";
  status: InventoryReturnStatus | "";
}

export const DEFAULT_RETURNS_FILTERS: ReturnsFiltersValues = {
  branch_id: undefined,
  work_area_id: undefined,
  code: "",
  output_code: "",
  reason: "",
  status: "",
};

export const RETURNS_STATUS_TABS = [
  { id: "", label: "Todos", color: "#94a3b8" },
  { id: "PendingApproval", label: "Pendiente aprobación", color: "#F97316" },
  { id: "Approved", label: "Aprobada", color: "#3b82f6" },
  { id: "InTransit", label: "En tránsito", color: "#8b5cf6" },
  { id: "UnderSupplierClaim", label: "Reclamo proveedor", color: "#eab308" },
  { id: "Completed", label: "Completada", color: "#22c55e" },
  { id: "Rejected", label: "Rechazada", color: "#ef4444" },
] as const;

export const RETURN_STATUS_LABEL: Record<InventoryReturnStatus, string> = {
  PendingApproval: "Pendiente aprobación",
  Approved: "Aprobada",
  InTransit: "En tránsito",
  UnderSupplierClaim: "En reclamo proveedor",
  Completed: "Completada",
  Rejected: "Rechazada",
  Annulled: "Anulada",
};

export const RETURN_STATUS_BADGE_CLASS: Record<InventoryReturnStatus, string> = {
  PendingApproval:
    "bg-orange-100 text-orange-800 border border-orange-200 dark:bg-orange-900/30 dark:text-orange-300 dark:border-orange-800",
  Approved:
    "bg-blue-100 text-blue-800 border border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800",
  InTransit:
    "bg-violet-100 text-violet-800 border border-violet-200 dark:bg-violet-900/30 dark:text-violet-300 dark:border-violet-800",
  UnderSupplierClaim:
    "bg-amber-100 text-amber-800 border border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800",
  Completed:
    "bg-emerald-100 text-emerald-800 border border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800",
  Rejected:
    "bg-red-100 text-red-800 border border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800",
  Annulled:
    "bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
};

export const RETURN_REASON_LABEL: Record<InventoryReturnReason, string> = {
  IncorrectOrWrongProduct: "Repuesto / producto incorrecto",
  MaterialSurplus: "Sobrante de materiales",
  OperationCancellation: "Cancelación de operaciones",
};

export const RETURN_RESOLUTION_LABEL: Record<InventoryReturnResolutionType, string> = {
  ReturnToStock: "Reingreso a inventario disponible",
  SupplierPhysicalReplacement: "Reemplazo físico por proveedor",
  SupplierCreditNoteOrCash: "Nota de crédito o efectivo (ajuste contable)",
  AccountingAdjustmentWriteOff: "Ajuste contable / baja de inventario",
};

export const RETURN_REASON_OPTIONS = [
  {
    value: "IncorrectOrWrongProduct",
    label: "Repuesto / producto incorrecto (no era el requerido)",
  },
  {
    value: "MaterialSurplus",
    label: "Sobrante de materiales previstos a la proyección",
  },
  {
    value: "OperationCancellation",
    label: "Cancelación de operaciones",
  },
];

export const RETURN_RESOLUTION_OPTIONS = [
  {
    value: "ReturnToStock",
    label: "Reingreso directo al inventario disponible",
  },
  {
    value: "SupplierPhysicalReplacement",
    label: "Proveedor brinda reemplazo físico (reposición)",
  },
  {
    value: "SupplierCreditNoteOrCash",
    label: "Recepción de Nota de Crédito o efectivo (salida/ajuste)",
  },
  {
    value: "AccountingAdjustmentWriteOff",
    label: "Ajuste contable / baja sin reingreso a disponible",
  },
];
