import {
  DepreciationPaymentStatusEnum,
  DepreciationPeriodStatusEnum,
} from "@app/modules/payroll/domain/enums/depreciation-enums/depreciation.enum";
import type { EnumType } from "@app/shared/types/enum.type";

export const DEPRECIATION_PAGE_SIZE = 5;

export const DEPRECIATION_PAYMENTS_PAGE_SIZE = 10;

export const ALL_OPTION_VALUE = "all";

const MONTH_NAMES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
] as const;

export const MONTH_OPTIONS: EnumType[] = MONTH_NAMES.map((label, index) => ({
  value: String(index + 1),
  label,
}));

export const getMonthName = (month: number): string =>
  MONTH_NAMES[month - 1] ?? String(month);

export const PERIOD_STATUS_LABEL: Record<DepreciationPeriodStatusEnum, string> = {
  [DepreciationPeriodStatusEnum.OPEN]: "Abierto",
  [DepreciationPeriodStatusEnum.CLOSED]: "Cerrado",
};

export const PERIOD_STATUS_FILTER_OPTIONS: EnumType[] = [
  { value: ALL_OPTION_VALUE, label: "Todos los estados" },
  ...Object.entries(PERIOD_STATUS_LABEL).map(([value, label]) => ({
    value,
    label,
  })),
];

export const PERIOD_STATUS_BADGE_CLASS: Record<DepreciationPeriodStatusEnum, string> = {
  [DepreciationPeriodStatusEnum.OPEN]:
    "bg-emerald-100! text-emerald-800! dark:bg-emerald-900/40! dark:text-emerald-200!",
  [DepreciationPeriodStatusEnum.CLOSED]:
    "bg-slate-200! text-slate-800! dark:bg-slate-700/60! dark:text-slate-200!",
};

export const PAYMENT_STATUS_LABEL: Record<DepreciationPaymentStatusEnum, string> = {
  [DepreciationPaymentStatusEnum.PENDING]: "Pendiente",
  [DepreciationPaymentStatusEnum.APPROVED]: "Aprobado",
  [DepreciationPaymentStatusEnum.PAID]: "Pagado",
  [DepreciationPaymentStatusEnum.CANCELLED]: "Cancelado",
};

export const PAYMENT_STATUS_FILTER_OPTIONS: EnumType[] = [
  { value: ALL_OPTION_VALUE, label: "Todos los estados" },
  ...[
    DepreciationPaymentStatusEnum.PENDING,
    DepreciationPaymentStatusEnum.APPROVED,
    DepreciationPaymentStatusEnum.PAID,
  ].map((status) => ({ value: status, label: PAYMENT_STATUS_LABEL[status] })),
];

export const MONTH_FILTER_OPTIONS: EnumType[] = [
  { value: ALL_OPTION_VALUE, label: "Todos los meses" },
  ...MONTH_OPTIONS,
];

export const PAYMENT_STATUS_BADGE_CLASS: Record<DepreciationPaymentStatusEnum, string> = {
  [DepreciationPaymentStatusEnum.PENDING]:
    "bg-amber-100! text-amber-800! dark:bg-amber-900/40! dark:text-amber-200!",
  [DepreciationPaymentStatusEnum.APPROVED]:
    "bg-sky-100! text-sky-800! dark:bg-sky-900/40! dark:text-sky-200!",
  [DepreciationPaymentStatusEnum.PAID]:
    "bg-emerald-100! text-emerald-800! dark:bg-emerald-900/40! dark:text-emerald-200!",
  [DepreciationPaymentStatusEnum.CANCELLED]:
    "bg-rose-100! text-rose-800! dark:bg-rose-900/40! dark:text-rose-200!",
};

export const WARNING_BADGE_CLASS =
  "bg-orange-100! text-orange-800! dark:bg-orange-900/40! dark:text-orange-200!";

export const MUTED_BADGE_CLASS =
  "bg-slate-200! text-slate-700! dark:bg-slate-700/60! dark:text-slate-200!";

export const POLICY_STATUS = {
  ACTIVE: "active",
  SCHEDULED: "scheduled",
  ENDED: "ended",
} as const;

export type PolicyStatus = (typeof POLICY_STATUS)[keyof typeof POLICY_STATUS];

export const POLICY_STATUS_LABEL: Record<PolicyStatus, string> = {
  [POLICY_STATUS.ACTIVE]: "Vigente",
  [POLICY_STATUS.SCHEDULED]: "Programada",
  [POLICY_STATUS.ENDED]: "Histórica",
};

export const POLICY_STATUS_BADGE_CLASS: Record<PolicyStatus, string> = {
  [POLICY_STATUS.ACTIVE]:
    "bg-emerald-100! text-emerald-800! dark:bg-emerald-900/40! dark:text-emerald-200!",
  [POLICY_STATUS.SCHEDULED]:
    "bg-sky-100! text-sky-800! dark:bg-sky-900/40! dark:text-sky-200!",
  [POLICY_STATUS.ENDED]: MUTED_BADGE_CLASS,
};

export const POLICY_STATUS_FILTER_OPTIONS: EnumType[] = [
  { value: ALL_OPTION_VALUE, label: "Todas las políticas" },
  { value: POLICY_STATUS.ACTIVE, label: "Vigentes" },
  { value: POLICY_STATUS.SCHEDULED, label: "Programadas" },
  { value: POLICY_STATUS.ENDED, label: "Históricas" },
];

export const contextMenuButtonClassName =
  "rounded-md! w-10! bg-transparent! border dark:border-slate-600! dark:hover:border-neutral-600!";
