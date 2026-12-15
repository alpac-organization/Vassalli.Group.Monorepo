import { resolveContractStatus } from "@app/modules/finance/domain/utils/contract-status.util";

import type { ContractDto } from "@app/modules/finance/domain/ApiContract/responses/contract-responses/get-contracts.response";
import type { ContractFiltersValues } from "@app/modules/finance/ui/pages/contract-management/contract-management.types";

const normalizeText = (value: string): string =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

export interface ContractsSummary {
  total: number;
  active: number;
  expiring: number;
  expired: number;
  terminated: number;
}

export const filterContracts = (
  contracts: ContractDto[],
  filters: ContractFiltersValues,
  today: Date = new Date(),
): ContractDto[] => {
  const search = normalizeText(filters.search);
  const customerId = filters.customer_id.trim();
  const status = filters.status.trim();
  const startDate = filters.start_date.trim();
  const endDate = filters.end_date.trim();

  return contracts.filter((contract) => {
    if (search) {
      const matchesNumber = normalizeText(contract.contract_number).includes(
        search,
      );
      const matchesCustomer = normalizeText(contract.customer_name).includes(
        search,
      );
      const matchesWarehouse = normalizeText(
        contract.warehouse_name ?? "",
      ).includes(search);
      const matchesProduct = normalizeText(
        contract.product_to_store ?? "",
      ).includes(search);
      const matchesPresentation = normalizeText(
        contract.product_presentation ?? "",
      ).includes(search);

      if (
        !matchesNumber &&
        !matchesCustomer &&
        !matchesWarehouse &&
        !matchesProduct &&
        !matchesPresentation
      ) {
        return false;
      }
    }

    if (customerId && contract.customer_id !== customerId) {
      return false;
    }

    if (status && resolveContractStatus(contract, today) !== status) {
      return false;
    }

    if (startDate && contract.end_date < startDate) {
      return false;
    }

    if (endDate && contract.start_date > endDate) {
      return false;
    }

    return true;
  });
};

export const getContractsSummary = (
  contracts: ContractDto[],
  today: Date = new Date(),
): ContractsSummary => {
  const summary: ContractsSummary = {
    total: contracts.length,
    active: 0,
    expiring: 0,
    expired: 0,
    terminated: 0,
  };

  for (const contract of contracts) {
    const status = resolveContractStatus(contract, today);
    summary[status] += 1;
  }

  return summary;
};

export const resolveContractCustomer = (
  rawName: string,
  customers: { label: string; value: string }[],
  fallback?: { customer_id: string; customer_name: string } | null,
): { customer_id: string; customer_name: string } => {
  const trimmedName = rawName.trim();
  const normalizedName = normalizeText(trimmedName);

  const matched = customers.find(
    (customer) => normalizeText(customer.label) === normalizedName,
  );

  if (matched) {
    return {
      customer_id: matched.value,
      customer_name: matched.label,
    };
  }

  if (
    fallback &&
    fallback.customer_id &&
    normalizeText(fallback.customer_name) === normalizedName
  ) {
    return {
      customer_id: fallback.customer_id,
      customer_name: trimmedName,
    };
  }

  const slug = normalizedName.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  return {
    customer_id: slug ? `manual-${slug}` : `manual-${Date.now()}`,
    customer_name: trimmedName,
  };
};

export const SUGAR_PRODUCT_VALUE = "Azúcar";

export const CONTRACT_PRODUCT_OPTIONS: { label: string; value: string }[] = [
  { value: "Trigo", label: "Trigo" },
  { value: "Maíz", label: "Maíz" },
  { value: "Soya", label: "Soya" },
  { value: "Arroz", label: "Arroz" },
  { value: "Café", label: "Café" },
  { value: SUGAR_PRODUCT_VALUE, label: SUGAR_PRODUCT_VALUE },
];

export const SUGAR_PRESENTATION_OPTIONS: { label: string; value: string }[] = [
  { value: "Azúcar a granel", label: "Azúcar a granel" },
  { value: "Sacos Yumbo", label: "Sacos Yumbo" },
  { value: "Sacos de 50 KG", label: "Sacos de 50 KG" },
];

export const isSugarProduct = (product?: string | null): boolean =>
  normalizeText(product ?? "") === normalizeText(SUGAR_PRODUCT_VALUE);

export const formatContractProduct = (
  productToStore?: string | null,
  productPresentation?: string | null,
): string => {
  const product = productToStore?.trim() ?? "";
  const presentation = productPresentation?.trim() ?? "";

  if (!product) return "—";
  if (presentation) return `${product} (${presentation})`;

  return product;
};

export const formatContractTons = (tons?: number | null): string => {
  if (tons == null || !Number.isFinite(tons)) return "—";

  const formatted = new Intl.NumberFormat("es-NI", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(tons);

  return `${formatted} ton`;
};

/**
 * Devuelve los contratos activos (vigentes o por vencer) que ya ocupan
 * la misma bodega, excluyendo opcionalmente el contrato que se está editando.
 */
export const findActiveWarehouseContracts = (
  contracts: ContractDto[],
  warehouseName?: string | null,
  excludeContractId?: string | null,
  today: Date = new Date(),
): ContractDto[] => {
  const normalizedWarehouse = normalizeText(warehouseName ?? "");

  if (!normalizedWarehouse) return [];

  return contracts.filter((contract) => {
    if (excludeContractId && contract.contract_id === excludeContractId) {
      return false;
    }

    if (normalizeText(contract.warehouse_name ?? "") !== normalizedWarehouse) {
      return false;
    }

    const status = resolveContractStatus(contract, today);
    return status === "active" || status === "expiring";
  });
};

export interface ContractAuthorizationSummary {
  total: number;
  pending_authorization: number;
  authorized: number;
  rejected: number;
}

export const getSubmittedContracts = (contracts: ContractDto[]): ContractDto[] =>
  contracts.filter(
    (contract) => (contract.authorization_status ?? "draft") !== "draft",
  );

/**
 * Contratos autorizados por Gerencia que están listos para recepción en almacén.
 */
export const getAuthorizedReceptionContracts = (
  contracts: ContractDto[],
): ContractDto[] =>
  contracts
    .filter(
      (contract) =>
        contract.authorization_status === "authorized" &&
        !contract.is_terminated,
    )
    .sort((first, second) =>
      (second.authorization_reviewed_at ?? second.updated_at).localeCompare(
        first.authorization_reviewed_at ?? first.updated_at,
      ),
    );

export const getContractAuthorizationSummary = (
  contracts: ContractDto[],
): ContractAuthorizationSummary => {
  const submitted = getSubmittedContracts(contracts);
  const summary: ContractAuthorizationSummary = {
    total: submitted.length,
    pending_authorization: 0,
    authorized: 0,
    rejected: 0,
  };

  for (const contract of submitted) {
    const authStatus = contract.authorization_status ?? "draft";
    if (
      authStatus === "pending_authorization" ||
      authStatus === "authorized" ||
      authStatus === "rejected"
    ) {
      summary[authStatus] += 1;
    }
  }

  return summary;
};

export const DEFAULT_CONTRACT_WAREHOUSES: { label: string; value: string }[] = [
  { value: "bodega-1", label: "Bodega 1" },
  { value: "bodega-2", label: "Bodega 2" },
  { value: "bodega-3", label: "Bodega 3" },
  { value: "bodega-4", label: "Bodega 4" },
  { value: "bodega-5", label: "Bodega 5" },
  { value: "bodega-6", label: "Bodega 6" },
  { value: "bodega-7", label: "Bodega 7" },
];

export const resolveContractWarehouse = (
  rawName: string,
  warehouses: { label: string; value: string }[],
  fallback?: {
    warehouse_id?: string | null;
    warehouse_name?: string | null;
  } | null,
): { warehouse_id: string; warehouse_name: string } => {
  const trimmedName = rawName.trim();
  const normalizedName = normalizeText(trimmedName);

  const matched = warehouses.find(
    (warehouse) => normalizeText(warehouse.label) === normalizedName,
  );

  if (matched) {
    return {
      warehouse_id: matched.value,
      warehouse_name: matched.label,
    };
  }

  if (
    fallback?.warehouse_id &&
    normalizeText(fallback.warehouse_name ?? "") === normalizedName
  ) {
    return {
      warehouse_id: fallback.warehouse_id,
      warehouse_name: trimmedName,
    };
  }

  const slug = normalizedName.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  return {
    warehouse_id: slug ? `manual-wh-${slug}` : `manual-wh-${Date.now()}`,
    warehouse_name: trimmedName,
  };
};

export const extractContractErrorMessage = (
  error: unknown,
  fallback: string,
): string => {
  if (typeof error === "string" && error.trim()) return error;
  if (error instanceof Error && error.message.trim()) return error.message;

  if (error && typeof error === "object" && "error" in error) {
    const description = (
      error as { error?: { description?: string } }
    ).error?.description;

    if (typeof description === "string" && description.trim()) {
      return description;
    }
  }

  return fallback;
};
