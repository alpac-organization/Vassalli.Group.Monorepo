import type { EnumType } from "@app/shared/types/enum.type";

/**
 * Alineado con ERP.Core.Database.Domain.Enums.RateType.
 * JsonStringEnumConverter() en BK usa nombres exactos del enum.
 */
export const RateTypeEnum = {
  CIF: { value: 2, label: "CIF", stringValue: "CIF" },
  MetricTon: { value: 4, label: "Tonelada métrica", stringValue: "MetricTon" },
  SquareMeter: { value: 5, label: "Metro cuadrado", stringValue: "SquareMeter" },
  Warehouse: { value: 6, label: "Almacén", stringValue: "Warehouse" },
  Container: { value: 7, label: "Contenedor", stringValue: "Container" },
} as const;

export type RateTypeEnum = (typeof RateTypeEnum)[keyof typeof RateTypeEnum];

export const RateTypeOptions: EnumType[] = Object.values(RateTypeEnum).map((item) => ({
  value: item.stringValue,
  label: item.label,
}));

/**
 * Alineado con ERP.Core.Database.Domain.Enums.ValorRateType.
 */
export const ValorRateTypeEnum = {
  Percentage: { value: 2, label: "Porcentaje", stringValue: "Percentage" },
  Currency: { value: 3, label: "Moneda", stringValue: "Currency" },
} as const;

export type ValorRateTypeEnum = (typeof ValorRateTypeEnum)[keyof typeof ValorRateTypeEnum];

export const ValorRateTypeOptions: EnumType[] = Object.values(ValorRateTypeEnum).map((item) => ({
  value: item.stringValue,
  label: item.label,
}));

/**
 * Alineado con ERP.Core.Database.Domain.Enums.BillingPeriod.
 */
export const BillingPeriodEnum = {
  PerOperation: { value: 2, label: "Por operación", stringValue: "PerOperation" },
  Daily: { value: 3, label: "Diario", stringValue: "Daily" },
  SemiMonthly: { value: 4, label: "Quincenal", stringValue: "SemiMonthly" },
  Monthly: { value: 5, label: "Mensual", stringValue: "Monthly" },
} as const;

export type BillingPeriodEnum = (typeof BillingPeriodEnum)[keyof typeof BillingPeriodEnum];

export const BillingPeriodOptions: EnumType[] = Object.values(BillingPeriodEnum).map((item) => ({
  value: item.stringValue,
  label: item.label,
}));

export type RateType = (typeof RateTypeEnum)[keyof typeof RateTypeEnum]["stringValue"];
export type ValorRateType = (typeof ValorRateTypeEnum)[keyof typeof ValorRateTypeEnum]["stringValue"];
export type BillingPeriod = (typeof BillingPeriodEnum)[keyof typeof BillingPeriodEnum]["stringValue"];
