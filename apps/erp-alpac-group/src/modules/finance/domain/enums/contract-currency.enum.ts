import type { EnumType } from "@app/shared/types/enum.type";

/**
 * @enum ContractCurrency
 * @description Monedas soportadas para los montos de contrato.
 */
export const ContractCurrency = {
  Usd: { value: 1, label: "USD - Dólar", stringValue: "USD" },
  Nio: { value: 2, label: "NIO - Córdoba", stringValue: "NIO" },
} as const;

export type ContractCurrencyEnum =
  (typeof ContractCurrency)[keyof typeof ContractCurrency];

export type ContractCurrencyType = ContractCurrencyEnum["stringValue"];

export const ContractCurrencyOptions: EnumType[] = Object.values(
  ContractCurrency,
).map((currency) => ({
  label: currency.label,
  value: currency.stringValue,
}));

export const CONTRACT_CURRENCY_LABELS: Record<ContractCurrencyType, string> = {
  USD: ContractCurrency.Usd.label,
  NIO: ContractCurrency.Nio.label,
};

export const CONTRACT_CURRENCY_SYMBOLS: Record<ContractCurrencyType, string> = {
  USD: "$",
  NIO: "C$",
};
