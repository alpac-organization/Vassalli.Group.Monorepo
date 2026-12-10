import type { EnumType } from "@app/shared/types/enum.type";

/**
 * @enum TaxRegimeEnum
 * @description Regímenes fiscales soportados por el backend (TaxRegimeType).
 */
export const TaxRegimeEnum = {
  GeneralJuridical: {
    value: 1,
    label: "Régimen General",
    stringValue: "GeneralJuridical",
    customerType: "Juridical",
  },
  GeneralNatural: {
    value: 2,
    label: "Régimen General",
    stringValue: "GeneralNatural",
    customerType: "Natural",
  },
  SimplifiedQuotaFixedNatural: {
    value: 3,
    label: "Cuota Fija Simplificada",
    stringValue: "SimplifiedQuotaFixedNatural",
    customerType: "Natural",
  },
} as const;

export type TaxRegimeEnum =
  (typeof TaxRegimeEnum)[keyof typeof TaxRegimeEnum];

/**
 * Opciones de régimen fiscal permitidas para un tipo de cliente.
 * - Juridical: Régimen General (autoseleccionado, no editable)
 * - Natural: Régimen General / Cuota Fija Simplificada
 */
export const getTaxRegimeOptions = (customerType?: string | null): EnumType[] => {
  if (!customerType) return [];

  return Object.values(TaxRegimeEnum)
    .filter((regime) => regime.customerType === customerType)
    .map((regime) => ({ value: regime.stringValue, label: regime.label }));
};

/**
 * El régimen solo es editable cuando el tipo de cliente tiene más de una opción
 * (Natural). En Jurídico se autoselecciona Régimen General y queda bloqueado.
 */
export const isTaxRegimeEditable = (customerType?: string | null): boolean =>
  getTaxRegimeOptions(customerType).length > 1;

/**
 * Resuelve el régimen fiscal al cambiar el tipo de cliente:
 * - Jurídico: fuerza Régimen General.
 * - Natural: conserva el valor actual si es válido; si no, lo limpia.
 * - Sin tipo: limpia el valor.
 */
export const resolveTaxRegimeForType = (
  customerType?: string | null,
  currentRegime?: string | null,
): string => {
  const options = getTaxRegimeOptions(customerType);

  if (options.length === 0) return "";
  if (options.length === 1) return String(options[0].value);

  return options.some((option) => option.value === currentRegime)
    ? (currentRegime ?? "")
    : "";
};

export const TaxRegimeOptions: EnumType[] = Object.values(TaxRegimeEnum).map(
  (regime) => ({ value: regime.stringValue, label: regime.label }),
);

export const taxRegimeLabel = (value?: string | null) => {
  if (!value) return "—";
  return (
    Object.values(TaxRegimeEnum).find((regime) => regime.stringValue === value)
      ?.label ?? value
  );
};
