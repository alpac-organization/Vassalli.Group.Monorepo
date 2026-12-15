import type { EnumType } from "@app/shared/types/enum.type";

/**
 * @enum ContractPaymentFrequency
 * @description Frecuencia de pago acordada en el contrato.
 */
export const ContractPaymentFrequency = {
  Monthly: { value: 1, label: "Mensual", stringValue: "monthly" },
  Quarterly: { value: 2, label: "Trimestral", stringValue: "quarterly" },
  Semiannual: { value: 3, label: "Semestral", stringValue: "semiannual" },
  Annual: { value: 4, label: "Anual", stringValue: "annual" },
  OneTime: { value: 5, label: "Pago único", stringValue: "one_time" },
} as const;

export type ContractPaymentFrequencyEnum =
  (typeof ContractPaymentFrequency)[keyof typeof ContractPaymentFrequency];

export type ContractPaymentFrequencyType =
  ContractPaymentFrequencyEnum["stringValue"];

export const ContractPaymentFrequencyOptions: EnumType[] = Object.values(
  ContractPaymentFrequency,
).map((frequency) => ({
  label: frequency.label,
  value: frequency.stringValue,
}));

export const CONTRACT_PAYMENT_FREQUENCY_LABELS: Record<
  ContractPaymentFrequencyType,
  string
> = {
  monthly: ContractPaymentFrequency.Monthly.label,
  quarterly: ContractPaymentFrequency.Quarterly.label,
  semiannual: ContractPaymentFrequency.Semiannual.label,
  annual: ContractPaymentFrequency.Annual.label,
  one_time: ContractPaymentFrequency.OneTime.label,
};
