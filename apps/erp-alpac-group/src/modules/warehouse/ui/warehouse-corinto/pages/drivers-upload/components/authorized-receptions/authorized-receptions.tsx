import {
  Building2,
  CalendarDays,
  CheckCircle2,
  Package,
  Scale,
  UploadCloud,
  Warehouse,
} from "lucide-react";

import { Badges, Button } from "@alpac/design-system";

import { formatDate } from "@app/shared/utils/string.utils";
import {
  formatContractProduct,
  formatContractTons,
} from "@app/modules/finance/ui/pages/contract-management/utils/contract-management.utils";

import { cardClassName } from "../../utils/drivers-upload.styles";

import type { ContractDto } from "@app/modules/finance/domain/ApiContract/responses/contract-responses/get-contracts.response";

interface AuthorizedReceptionsProps {
  contracts: ContractDto[];
  isLoading?: boolean;
  selectedContractId: string | null;
  loadedContractId: string | null;
  onSelectContract: (contract: ContractDto) => void;
}

export const AuthorizedReceptions = function ({
  contracts,
  isLoading = false,
  selectedContractId,
  loadedContractId,
  onSelectContract,
}: AuthorizedReceptionsProps) {
  if (isLoading) {
    return (
      <div
        className={`${cardClassName} text-sm text-slate-500 dark:text-slate-400`}
      >
        Verificando recepciones autorizadas por Gerencia...
      </div>
    );
  }

  if (contracts.length === 0) {
    return (
      <div
        className={`${cardClassName} flex flex-col gap-1 text-sm text-slate-500 dark:text-slate-400`}
      >
        <span className="font-semibold text-slate-700 dark:text-slate-200">
          Recepciones autorizadas por Gerencia
        </span>
        <p className="m-0!">
          No hay contratos autorizados pendientes de recepción en este momento.
          Cuando Gerencia autorice un contrato, aparecerá aquí con el cliente,
          producto, toneladas y bodega asignada.
        </p>
      </div>
    );
  }

  return (
    <div className={`flex flex-col gap-4 ${cardClassName}`}>
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-0.5">
          <h3 className="m-0! flex items-center gap-2 text-base font-semibold text-slate-800 dark:text-slate-100">
            <CheckCircle2 size={18} className="text-emerald-600 dark:text-emerald-400" />
            Recepciones autorizadas por Gerencia ({contracts.length})
          </h3>
          <p className="m-0! text-sm text-slate-500 dark:text-slate-400">
            Contratos aprobados para recibir mercancía en almacén. Selecciona una
            recepción para subir la lista de conductores del cliente.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {contracts.map((contract) => {
          const isSelected = selectedContractId === contract.contract_id;
          const hasLoadedList = loadedContractId === contract.contract_id;
          const productLabel = formatContractProduct(
            contract.product_to_store,
            contract.product_presentation,
          );
          const tonsLabel = formatContractTons(contract.tons_to_receive);
          const warehouseLabel = contract.warehouse_name?.trim() || "Sin asignar";

          return (
            <div
              key={contract.contract_id}
              className={`flex flex-col justify-between gap-3 rounded-xl border p-4 transition-all ${
                isSelected
                  ? "border-emerald-500 bg-emerald-50/70 ring-2 ring-emerald-500/20 dark:border-emerald-500 dark:bg-emerald-900/20"
                  : "border-slate-200 bg-slate-50/70 dark:border-slate-700 dark:bg-[#1f232b]"
              }`}
            >
              <div className="flex flex-col gap-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                    {contract.contract_number}
                  </span>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badges
                      label="Autorizado"
                      color="transparent"
                      className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200"
                    />
                    {contract.is_sublease && (
                      <Badges
                        label="Subarriendo"
                        color="transparent"
                        className="bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200"
                      />
                    )}
                    {hasLoadedList && (
                      <Badges
                        label="Lista cargada"
                        color="transparent"
                        className="bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200"
                      />
                    )}
                  </div>
                </div>

                <p className="m-0! text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                  Realizar recepción de{" "}
                  <strong>{tonsLabel}</strong> de{" "}
                  <strong>{productLabel}</strong> del cliente{" "}
                  <strong>{contract.customer_name}</strong> en{" "}
                  <strong>{warehouseLabel}</strong>.
                </p>

                <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <div className="flex items-center gap-1.5">
                    <Building2 size={14} className="shrink-0 text-slate-400" />
                    <span className="truncate">{contract.customer_name}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Warehouse size={14} className="shrink-0 text-slate-400" />
                    <span className="truncate">{warehouseLabel}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Package size={14} className="shrink-0 text-slate-400" />
                    <span className="truncate">{productLabel}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Scale size={14} className="shrink-0 text-slate-400" />
                    <span className="font-semibold tabular-nums">
                      {tonsLabel}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-3 dark:border-slate-700">
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <CalendarDays size={13} />
                  {formatDate(contract.start_date)} -{" "}
                  {formatDate(contract.end_date)}
                </span>

                <Button
                  type="button"
                  size="small"
                  icon={<UploadCloud size={14} />}
                  label={
                    isSelected
                      ? "Seleccionada para carga"
                      : "Subir lista de conductores"
                  }
                  onClick={() => onSelectContract(contract)}
                  className={
                    isSelected
                      ? "text-[13px]! rounded-md! text-white! bg-emerald-600! dark:bg-emerald-700!"
                      : "text-[13px]! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!"
                  }
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
