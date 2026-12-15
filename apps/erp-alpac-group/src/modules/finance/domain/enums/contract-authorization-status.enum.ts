import type { EnumType } from "@app/shared/types/enum.type";

/**
 * @enum ContractAuthorizationStatus
 * @description Flujo de autorización del contrato entre Finanzas y Gerencia.
 */
export const ContractAuthorizationStatus = {
  Draft: { value: 1, label: "Borrador", stringValue: "draft" },
  PendingAuthorization: {
    value: 2,
    label: "Pendiente de autorización",
    stringValue: "pending_authorization",
  },
  Authorized: { value: 3, label: "Autorizado", stringValue: "authorized" },
  Rejected: { value: 4, label: "Rechazado", stringValue: "rejected" },
} as const;

export type ContractAuthorizationStatusEnum =
  (typeof ContractAuthorizationStatus)[keyof typeof ContractAuthorizationStatus];

export type ContractAuthorizationStatusType =
  ContractAuthorizationStatusEnum["stringValue"];

export const ContractAuthorizationStatusOptions: EnumType[] = Object.values(
  ContractAuthorizationStatus,
).map((status) => ({
  label: status.label,
  value: status.stringValue,
}));

export const MANAGEMENT_CONTRACT_STATUS_OPTIONS: EnumType[] = [
  {
    label: ContractAuthorizationStatus.PendingAuthorization.label,
    value: ContractAuthorizationStatus.PendingAuthorization.stringValue,
  },
  {
    label: ContractAuthorizationStatus.Authorized.label,
    value: ContractAuthorizationStatus.Authorized.stringValue,
  },
  {
    label: ContractAuthorizationStatus.Rejected.label,
    value: ContractAuthorizationStatus.Rejected.stringValue,
  },
];

export const CONTRACT_AUTHORIZATION_LABELS: Record<
  ContractAuthorizationStatusType,
  string
> = {
  draft: ContractAuthorizationStatus.Draft.label,
  pending_authorization: ContractAuthorizationStatus.PendingAuthorization.label,
  authorized: ContractAuthorizationStatus.Authorized.label,
  rejected: ContractAuthorizationStatus.Rejected.label,
};

export const CONTRACT_AUTHORIZATION_BADGE_CLASS: Record<
  ContractAuthorizationStatusType,
  string
> = {
  draft:
    "bg-slate-200 text-slate-700 dark:bg-slate-700/60 dark:text-slate-200",
  pending_authorization:
    "bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200",
  authorized:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200",
  rejected: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200",
};
