import type { EnumType } from "@app/shared/types/enum.type";

/**
 * @enum ContractStatus
 * @description Estado visible de un contrato.
 *
 * Los estados `expiring` y `expired` se derivan de la fecha de fin, no se
 * almacenan: la base solo guarda `is_terminated` para la anulación manual.
 */
export const ContractStatus = {
  Active: { value: 1, label: "Vigente", stringValue: "active" },
  Expiring: { value: 2, label: "Por vencer", stringValue: "expiring" },
  Expired: { value: 3, label: "Vencido", stringValue: "expired" },
  Terminated: { value: 4, label: "Finalizado", stringValue: "terminated" },
} as const;

export type ContractStatusEnum =
  (typeof ContractStatus)[keyof typeof ContractStatus];

export type ContractStatusType = ContractStatusEnum["stringValue"];

export const ContractStatusOptions: EnumType[] = Object.values(
  ContractStatus,
).map((status) => ({
  label: status.label,
  value: status.stringValue,
}));

export const CONTRACT_STATUS_LABELS: Record<ContractStatusType, string> = {
  active: ContractStatus.Active.label,
  expiring: ContractStatus.Expiring.label,
  expired: ContractStatus.Expired.label,
  terminated: ContractStatus.Terminated.label,
};

export const CONTRACT_STATUS_BADGE_CLASS: Record<ContractStatusType, string> =
  {
    active:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200",
    expiring:
      "bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200",
    expired: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200",
    terminated:
      "bg-slate-200 text-slate-700 dark:bg-slate-700/60 dark:text-slate-200",
  };
