/**
 * Estado de un período de depreciación (valores string que usa el backend).
 */
export const DepreciationPeriodStatusEnum = {
   OPEN: "Open",
   CLOSED: "Closed",
} as const;

export type DepreciationPeriodStatusEnum =
   (typeof DepreciationPeriodStatusEnum)[keyof typeof DepreciationPeriodStatusEnum];

export const DepreciationPaymentStatusEnum = {
   PENDING: "Pending",
   APPROVED: "Approved",
   PAID: "Paid",
   CANCELLED: "Cancelled",
} as const;

export type DepreciationPaymentStatusEnum =
   (typeof DepreciationPaymentStatusEnum)[keyof typeof DepreciationPaymentStatusEnum];

export const DepreciationCalculationTypeEnum = {
   FIXED_MONTHLY: "FixedMonthly",
   PRORATED_BY_SCHEDULED_WORKING_DAYS: "ProratedByScheduledWorkingDays",
} as const;

export type DepreciationCalculationTypeEnum =
   (typeof DepreciationCalculationTypeEnum)[keyof typeof DepreciationCalculationTypeEnum];
