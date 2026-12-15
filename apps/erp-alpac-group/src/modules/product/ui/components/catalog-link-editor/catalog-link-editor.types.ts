import type { CurrencyCode } from "@app/core/enums/currency.enum";
import type {
  ProductSupplierTierPrice,
  ProductSupplierTierPricePayload,
} from "@app/modules/product/domain/ApiContract/shared/product-supplier";

export type CatalogLinkTierForm = {
  id: string;
  min_quantity: string;
  preferential_price: string;
  currency: CurrencyCode;
  valid_from: string;
  valid_to: string;
};

/**
 * @property entity_id
 */
export type CatalogLinkItemForm = {
  entity_id: string;
  entity_label: string;
  unit_price: string;
  currency: CurrencyCode;
  lock_currency?: boolean;
  unit_measure_id: string;
  tier_prices: CatalogLinkTierForm[];
};

export type CatalogLinkOption = {
  value: string;
  label: string;
};

export type CatalogLinkEditorProps = {
  title: string;
  emptyLabel: string;
  addButtonLabel: string;
  entityLabel: string;
  entityPlaceholder: string;
  options: CatalogLinkOption[];
  unitMeasureOptions?: CatalogLinkOption[];
  items: CatalogLinkItemForm[];
  isLoadingOptions?: boolean;
  isLoadingUnitMeasures?: boolean;
  disabled?: boolean;
  lockEntity?: boolean;
  hideUnitMeasure?: boolean;
  canRemove?: boolean;  
  onAddClick?: () => void;
  onChange: (items: CatalogLinkItemForm[]) => void;
};

export const emptyCatalogLinkTier = (
  currency: CurrencyCode = "USD",
): CatalogLinkTierForm => ({
  id: crypto.randomUUID(),
  min_quantity: "",
  preferential_price: "",
  currency,
  valid_from: new Date().toISOString().slice(0, 10),
  valid_to: "",
});

export const formatPreferentialTierTitle = (
  tier: Pick<
    CatalogLinkTierForm,
    "min_quantity" | "preferential_price" | "currency"
  >,
  options?: { showCurrency?: boolean; index?: number },
): string => {
  if (tier.min_quantity.trim() && tier.preferential_price.trim()) {
    const base = `Desde ${tier.min_quantity} · ${tier.preferential_price}`;
    return options?.showCurrency ? `${base} ${tier.currency}` : base;
  }

  if (options?.index != null) {
    return `Precio preferencial #${options.index + 1}`;
  }

  return "Precio preferencial";
};

export const emptyCatalogLinkItem = (): CatalogLinkItemForm => ({
  entity_id: "",
  entity_label: "",
  unit_price: "",
  currency: "USD",
  unit_measure_id: "",
  tier_prices: [],
});

export const resolveLinkUnitMeasureId = (
  raw?: string | null,
): string | null => {
  const trimmed = raw?.trim();
  return trimmed ? trimmed : null;
};

export const resolveLinkCurrency = (raw?: string | null): CurrencyCode =>
  raw === "NIO" ? "NIO" : "USD";

export const resolveLinkCurrencyPayload = (raw?: string | null): CurrencyCode =>
  resolveLinkCurrency(raw);

const todayUtcDateOnly = (): string => new Date().toISOString().slice(0, 10);

export const validatePreferentialDates = (
  validFrom: string,
  validTo?: string | null,
): string | null => {
  const from = validFrom.trim();
  if (!from) return "La fecha de inicio del preferencial es requerida.";

  const today = todayUtcDateOnly();
  if (from < today) {
    return "La fecha de inicio no puede ser un día pasado ";
  }

  const to = validTo?.trim();
  if (to && to < from) {
    return "La fecha de fin debe ser mayor o igual a la de inicio.";
  }

  return null;
};

export const validateCatalogLinkPreferentialDates = (
  links: CatalogLinkItemForm[],
): string | null => {
  for (const link of links) {
    const tier = link.tier_prices[0];
    if (!tier) continue;
    const hasAnyField =
      tier.min_quantity.trim() ||
      tier.preferential_price.trim() ||
      tier.valid_from.trim() ||
      tier.valid_to.trim();
    if (!hasAnyField) continue;
    if (
      !tier.min_quantity.trim() ||
      !tier.preferential_price.trim() ||
      !tier.valid_from.trim()
    ) {
      return `Complete el precio preferencial de "${link.entity_label || link.entity_id}" o quítelo.`;
    }
    const dateError = validatePreferentialDates(tier.valid_from, tier.valid_to);
    if (dateError) {
      return `${dateError} (${link.entity_label || link.entity_id})`;
    }
  }
  return null;
};

export const mapCatalogLinkItemsToTierPayload = (
  tiers: CatalogLinkTierForm[],
  fallbackCurrency?: CurrencyCode | null,
  unitMeasureId?: string | null,
): ProductSupplierTierPricePayload[] =>
  tiers
    .filter(
      (tier) =>
        tier.min_quantity.trim() !== "" &&
        tier.preferential_price.trim() !== "" &&
        tier.valid_from.trim() !== "",
    )
    .slice(0, 1)
    .map((tier) => ({
      min_quantity: Number(tier.min_quantity),
      preferential_price: Number(tier.preferential_price),
      currency: resolveLinkCurrency(tier.currency || fallbackCurrency),
      valid_from: tier.valid_from,
      valid_to: tier.valid_to.trim() ? tier.valid_to : null,
      ...(resolveLinkUnitMeasureId(unitMeasureId)
        ? { unit_measure_id: resolveLinkUnitMeasureId(unitMeasureId) }
        : {}),
    }));

export const resolveTierPricesForPatch = (
  preferentialTouched: boolean,
  tiers: CatalogLinkTierForm[],
  fallbackCurrency?: CurrencyCode | null,
  unitMeasureId?: string | null,
): ProductSupplierTierPricePayload[] | undefined => {
  if (!preferentialTouched) return undefined;
  return mapCatalogLinkItemsToTierPayload(
    tiers,
    fallbackCurrency,
    unitMeasureId,
  );
};

export const mapTierPricesToCatalogForm = (
  tiers?: ProductSupplierTierPrice[] | null,
  fallbackCurrency?: CurrencyCode | null,
): CatalogLinkTierForm[] =>
  (tiers ?? []).slice(0, 1).map((tier) => ({
    id: tier.tier_price_id || crypto.randomUUID(),
    min_quantity: String(tier.min_quantity ?? ""),
    preferential_price: String(tier.preferential_price ?? ""),
    currency: resolveLinkCurrency(tier.currency ?? fallbackCurrency),
    valid_from: tier.valid_from?.slice(0, 10) ?? "",
    valid_to: tier.valid_to?.slice(0, 10) ?? "",
  }));
