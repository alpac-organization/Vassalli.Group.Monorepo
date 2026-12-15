import { describe, expect, it } from "vitest";

import { buildContractNumber } from "@app/modules/finance/domain/utils/contract-number.util";
import {
  daysUntilExpiration,
  resolveContractStatus,
} from "@app/modules/finance/domain/utils/contract-status.util";
import {
  CONTRACT_PRODUCT_OPTIONS,
  DEFAULT_CONTRACT_WAREHOUSES,
  SUGAR_PRESENTATION_OPTIONS,
  extractContractErrorMessage,
  filterContracts,
  findActiveWarehouseContracts,
  formatContractProduct,
  formatContractTons,
  getAuthorizedReceptionContracts,
  getContractAuthorizationSummary,
  getContractsSummary,
  getSubmittedContracts,
  isSugarProduct,
  resolveContractCustomer,
  resolveContractWarehouse,
} from "./contract-management.utils";

import type { ContractDto } from "@app/modules/finance/domain/ApiContract/responses/contract-responses/get-contracts.response";
import type { ContractFiltersValues } from "@app/modules/finance/ui/pages/contract-management/contract-management.types";

const buildContract = (overrides: Partial<ContractDto> = {}): ContractDto => ({
  contract_id: "c-1",
  contract_number: "CT-2026-0001",
  customer_id: "cust-1",
  customer_name: "Agroindustrial del Pacífico",
  warehouse_id: "wh-1",
  warehouse_name: "Bodega Corinto 1",
  product_to_store: "Azúcar",
  product_presentation: "Sacos Yumbo",
  tons_to_receive: 1250.5,
  start_date: "2026-01-01",
  end_date: "2026-12-31",
  amount: 1500,
  currency: "USD",
  payment_frequency: "monthly",
  notes: null,
  is_terminated: false,
  document: {
    file_name: "contrato-0001.pdf",
    content_type: "application/pdf",
    size_bytes: 2048,
    uploaded_at: "2026-01-01T12:00:00.000Z",
    file_url: null,
  },
  created_at: "2026-01-01T12:00:00.000Z",
  updated_at: "2026-01-01T12:00:00.000Z",
  ...overrides,
});

const emptyFilters: ContractFiltersValues = {
  search: "",
  customer_id: "",
  status: "",
  start_date: "",
  end_date: "",
};

describe("contract-number.util", () => {
  it("genera el correlativo inicial cuando no hay contratos del año", () => {
    expect(buildContractNumber([], 2026)).toBe("CT-2026-0001");
    expect(buildContractNumber(["CT-2025-0010"], 2026)).toBe("CT-2026-0001");
  });

  it("incrementa desde el número más alto del año actual", () => {
    expect(
      buildContractNumber(["CT-2026-0001", "CT-2026-0014", "CT-2026-0003"], 2026),
    ).toBe("CT-2026-0015");
  });
});

describe("contract-status.util", () => {
  const today = new Date(2026, 5, 15); // 2026-06-15

  it("resuelve vigente, por vencer, vencido y finalizado", () => {
    expect(
      resolveContractStatus({ end_date: "2026-08-01", is_terminated: false }, today),
    ).toBe("active");
    expect(
      resolveContractStatus({ end_date: "2026-07-10", is_terminated: false }, today),
    ).toBe("expiring");
    expect(
      resolveContractStatus({ end_date: "2026-06-14", is_terminated: false }, today),
    ).toBe("expired");
    expect(
      resolveContractStatus({ end_date: "2026-08-01", is_terminated: true }, today),
    ).toBe("terminated");
  });

  it("calcula días restantes hasta el vencimiento", () => {
    expect(daysUntilExpiration({ end_date: "2026-06-20" }, today)).toBe(5);
    expect(daysUntilExpiration({ end_date: "2026-06-10" }, today)).toBe(-5);
    expect(daysUntilExpiration({ end_date: "fecha-invalida" }, today)).toBeNull();
  });
});

describe("contract-management.utils", () => {
  const today = new Date(2026, 5, 15); // 2026-06-15

  const contracts: ContractDto[] = [
    buildContract({
      contract_id: "1",
      contract_number: "CT-2026-0001",
      customer_id: "cust-1",
      customer_name: "Agroindustrial del Pacífico",
      start_date: "2026-01-01",
      end_date: "2026-12-31",
    }),
    buildContract({
      contract_id: "2",
      contract_number: "CT-2026-0002",
      customer_id: "cust-2",
      customer_name: "Logística Corinto S.A.",
      start_date: "2025-07-01",
      end_date: "2026-07-05",
    }),
    buildContract({
      contract_id: "3",
      contract_number: "CT-2025-0009",
      customer_id: "cust-2",
      customer_name: "Logística Corinto S.A.",
      start_date: "2025-01-01",
      end_date: "2026-01-01",
    }),
    buildContract({
      contract_id: "4",
      contract_number: "CT-2026-0003",
      customer_id: "cust-3",
      customer_name: "CASUR Export",
      start_date: "2026-02-01",
      end_date: "2027-02-01",
      is_terminated: true,
    }),
  ];

  it("calcula el resumen por estado", () => {
    expect(getContractsSummary(contracts, today)).toEqual({
      total: 4,
      active: 1,
      expiring: 1,
      expired: 1,
      terminated: 1,
    });
  });

  it("filtra por búsqueda sin acentos, cliente, estado y vigencia", () => {
    expect(
      filterContracts(contracts, { ...emptyFilters, search: "pacifico" }, today),
    ).toHaveLength(1);

    expect(
      filterContracts(contracts, { ...emptyFilters, search: "ct-2025" }, today),
    ).toHaveLength(1);

    expect(
      filterContracts(contracts, { ...emptyFilters, search: "corinto 1" }, today),
    ).toHaveLength(4);

    expect(
      filterContracts(contracts, { ...emptyFilters, search: "azucar" }, today),
    ).toHaveLength(4);

    expect(
      filterContracts(contracts, { ...emptyFilters, search: "yumbo" }, today),
    ).toHaveLength(4);

    expect(
      filterContracts(contracts, { ...emptyFilters, customer_id: "cust-2" }, today),
    ).toHaveLength(2);

    expect(
      filterContracts(contracts, { ...emptyFilters, status: "expiring" }, today),
    ).toHaveLength(1);

    expect(
      filterContracts(
        contracts,
        { ...emptyFilters, start_date: "2026-06-01", end_date: "2026-06-30" },
        today,
      ).map((item) => item.contract_id),
    ).toEqual(["1", "2", "4"]);
  });

  it("resuelve cliente existente o crea identificador para cliente escrito manualmente", () => {
    const customers = [
      { value: "cust-1", label: "Agroindustrial del Pacífico" },
      { value: "cust-2", label: "CASUR Export" },
    ];

    expect(
      resolveContractCustomer("agroindustrial del pacifico", customers),
    ).toEqual({
      customer_id: "cust-1",
      customer_name: "Agroindustrial del Pacífico",
    });

    expect(
      resolveContractCustomer("  Nuevo Cliente S.A.  ", customers),
    ).toEqual({
      customer_id: "manual-nuevo-cliente-s-a",
      customer_name: "Nuevo Cliente S.A.",
    });
  });

  it("expone los productos y presentaciones de azúcar esperadas", () => {
    expect(CONTRACT_PRODUCT_OPTIONS.map((item) => item.label)).toEqual([
      "Trigo",
      "Maíz",
      "Soya",
      "Arroz",
      "Café",
      "Azúcar",
    ]);

    expect(SUGAR_PRESENTATION_OPTIONS.map((item) => item.label)).toEqual([
      "Azúcar a granel",
      "Sacos Yumbo",
      "Sacos de 50 KG",
    ]);

    expect(isSugarProduct("Azúcar")).toBe(true);
    expect(isSugarProduct("azucar")).toBe(true);
    expect(isSugarProduct("Maíz")).toBe(false);

    expect(formatContractProduct("Azúcar", "Sacos de 50 KG")).toBe(
      "Azúcar (Sacos de 50 KG)",
    );
    expect(formatContractProduct("Maíz", null)).toBe("Maíz");
    expect(formatContractProduct(null, null)).toBe("—");

    expect(formatContractTons(1250.5)).toBe("1,250.5 ton");
    expect(formatContractTons(500)).toBe("500 ton");
    expect(formatContractTons(null)).toBe("—");
  });

  it("expone las bodegas por defecto de Bodega 1 a Bodega 7", () => {
    expect(DEFAULT_CONTRACT_WAREHOUSES.map((item) => item.label)).toEqual([
      "Bodega 1",
      "Bodega 2",
      "Bodega 3",
      "Bodega 4",
      "Bodega 5",
      "Bodega 6",
      "Bodega 7",
    ]);
  });

  it("resuelve bodega existente o crea identificador para bodega escrita manualmente", () => {
    const warehouses = [
      { value: "wh-1", label: "Bodega Corinto 1" },
      { value: "wh-2", label: "Bodega Managua" },
    ];

    expect(
      resolveContractWarehouse("bodega corinto 1", warehouses),
    ).toEqual({
      warehouse_id: "wh-1",
      warehouse_name: "Bodega Corinto 1",
    });

    expect(
      resolveContractWarehouse("  Bodega Norte #3  ", warehouses),
    ).toEqual({
      warehouse_id: "manual-wh-bodega-norte-3",
      warehouse_name: "Bodega Norte #3",
    });
  });

  it("detecta contratos activos en la misma bodega e ignora vencidos, finalizados y el propio contrato", () => {
    const conflicts = findActiveWarehouseContracts(
      contracts,
      "bodega corinto 1",
      null,
      today,
    );

    expect(conflicts.map((item) => item.contract_id)).toEqual(["1", "2"]);

    const excludingFirst = findActiveWarehouseContracts(
      contracts,
      "Bodega Corinto 1",
      "1",
      today,
    );

    expect(excludingFirst.map((item) => item.contract_id)).toEqual(["2"]);

    const freeWarehouse = findActiveWarehouseContracts(
      contracts,
      "Bodega 7",
      null,
      today,
    );

    expect(freeWarehouse).toHaveLength(0);
  });

  it("filtra contratos enviados a Gerencia y calcula el resumen de autorización", () => {
    const list: ContractDto[] = [
      buildContract({ contract_id: "d1", authorization_status: "draft" }),
      buildContract({
        contract_id: "p1",
        authorization_status: "pending_authorization",
      }),
      buildContract({ contract_id: "a1", authorization_status: "authorized" }),
      buildContract({ contract_id: "r1", authorization_status: "rejected" }),
    ];

    expect(getSubmittedContracts(list).map((item) => item.contract_id)).toEqual(
      ["p1", "a1", "r1"],
    );

    expect(getContractAuthorizationSummary(list)).toEqual({
      total: 3,
      pending_authorization: 1,
      authorized: 1,
      rejected: 1,
    });

    const authorizedForWarehouse = getAuthorizedReceptionContracts([
      ...list,
      buildContract({
        contract_id: "a-terminated",
        authorization_status: "authorized",
        is_terminated: true,
      }),
    ]);

    expect(authorizedForWarehouse.map((item) => item.contract_id)).toEqual([
      "a1",
    ]);
  });

  it("extrae mensajes de error de distintas estructuras", () => {
    expect(extractContractErrorMessage(new Error("Fallo local"), "Fallback")).toBe(
      "Fallo local",
    );
    expect(
      extractContractErrorMessage(
        { error: { description: "Error de API" } },
        "Fallback",
      ),
    ).toBe("Error de API");
    expect(extractContractErrorMessage(null, "Fallback")).toBe("Fallback");
  });
});
