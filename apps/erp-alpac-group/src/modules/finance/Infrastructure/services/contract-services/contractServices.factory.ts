import { warehouseHttpHandler } from "@app/core/adapters";
import { ContractServices } from "@app/modules/finance/Infrastructure/services/contract-services/ContractServices";
import { LocalContractServices } from "@app/modules/finance/Infrastructure/services/contract-services/LocalContractServices";

import type { IContractServices } from "@app/modules/finance/Application/interfaces/IContractServices";

export type ContractsSource = "local" | "api";

/**
 * Origen de los contratos.
 *
 * - `local` (por defecto): IndexedDB del navegador.
 * - `api`: endpoint del backend, activarlo con VITE_FINANCE_CONTRACTS_SOURCE=api.
 */
export const contractsSource: ContractsSource =
  import.meta.env.VITE_FINANCE_CONTRACTS_SOURCE === "api" ? "api" : "local";

export const contractServices: IContractServices =
  contractsSource === "api"
    ? new ContractServices(warehouseHttpHandler)
    : new LocalContractServices();
