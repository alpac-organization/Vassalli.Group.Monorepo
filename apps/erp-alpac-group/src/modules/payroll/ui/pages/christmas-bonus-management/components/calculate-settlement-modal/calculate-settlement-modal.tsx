import { Button, Dropdown, Modal } from "@alpac/design-system";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import type { CalculateAnnualSettlementRequest } from "@app/modules/payroll/domain/ApiContract/Requests/christmas-bonus-requests/calculate-annual-settlement.request";
import type { ChristmasBonusAnnualBatchResultDto } from "@app/modules/payroll/domain/ApiContract/Responses/christmas-bonus-responses/christmas-bonus-settlement.response";
import { useChristmasBonusSettlement } from "@app/modules/payroll/ui/hooks/christmas-bonus/useChristmasBonusSettlement";
import type { CalculateSettlementModalProps } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/calculate-settlement-modal/calculate-settlement-modal.types";
import { ModalFooter } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/modal-footer/modal-footer";
import { SettlementTotals } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/settlement-totals/settlement-totals";
import { SkippedGroups } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/skipped-groups/skipped-groups";
import { SummaryItem } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/summary-item/summary-item";
import {
  christmasBonusDropdownClassName,
  christmasBonusLabelClassName,
  christmasBonusPrimaryButtonClassName,
  christmasBonusSecondaryButtonClassName,
} from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/christmas-bonus.variants";
import { useCompanies } from "@app/modules/auth/ui/hooks/useCompanies";
import { ConfirmModal } from "@app/shared/components/confirm-modal/confirm-modal";
import { groupSkippedItems } from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/christmas-bonus-settlement.utils";
import { useMappedError } from "@app/shared/hooks/useMappedError";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { formatDate } from "@app/shared/utils/string.utils";
import { CheckIcon } from "lucide-react";
import { useMemo, useState } from "react";

export const CalculateSettlementModal = ({
  endYear,
  isCycleOpen,
  isOpen,
  onClose,
  onRequestError,
}: CalculateSettlementModalProps) => {
  const { companyId, moduleCode } = useUserStore();
  const { getMappedError } = useMappedError();
  const { CalculateAnnualSettlement } = useChristmasBonusSettlement();
  const { GetBranchesQuery } = useCompanies(
    companyId ? { company_id: companyId } : undefined,
  );

  const branchOptions = useMemo(
    () =>
      (GetBranchesQuery.data ?? []).map((branch) => ({
        value: String(branch.branch_id),
        label: branch.branch_name,
      })),
    [GetBranchesQuery.data],
  );
  const [selectedBranchId, setSelectedBranchId] = useState("");

  const [result, setResult] = useState<ChristmasBonusAnnualBatchResultDto | null>(
    null,
  );

  const skippedGroups = useMemo(
    () =>
      groupSkippedItems(
        (result?.skipped_items ?? []).map((item) => ({
          name: item.collaborator_fullname,
          reason: item.reason,
          error_code: item.error_code,
        })),
      ),
    [result],
  );

  const handleClose = () => {
    setResult(null);
    setSelectedBranchId("");
    onClose();
  };

  const handleCalculate = async () => {
    if (!selectedBranchId || isCycleOpen) return;

    const payload: CalculateAnnualSettlementRequest = {
      company_id: companyId,
      module_code: moduleCode,
      end_year: endYear,
      branch_id: selectedBranchId,
    };

    try {
      const response = await CalculateAnnualSettlement.mutateAsync(payload);
      setResult(response);
    } catch (error) {
      const mapped = getMappedError(error as ApiErrorResponse);
      onRequestError?.(
        mapped.description ||
          "No se pudo calcular la liquidación anual. Intente de nuevo.",
      );
    }
  };

  return (
    <>
      <ConfirmModal
        variant="warning"
        type="SEND"
        title="¿Desea calcular la liquidación anual de aguinaldo?"
        isOpen={isOpen && !result}
        onClose={handleClose}
        buttonActionLabel="Calcular"
        buttonActionClass={christmasBonusPrimaryButtonClassName}
        buttonCancelClass={christmasBonusSecondaryButtonClassName}
        isLoading={CalculateAnnualSettlement.isPending}
        disabled={CalculateAnnualSettlement.isPending}
        actionDisabled={!selectedBranchId || isCycleOpen}
        handleFinalAction={() => {
          void handleCalculate();
        }}
      >
        <div className="flex flex-col gap-3 text-center text-sm text-slate-700 dark:text-slate-300">
          <p>
            Se calculará el ciclo <strong>{endYear}</strong> (del 01/12/
            {endYear - 1} al 30/11/{endYear}).
          </p>
          {isCycleOpen && (
            <p className="font-semibold text-amber-600 dark:text-amber-400">
              Este ciclo aún no ha cerrado: se podrá calcular desde el 30/11/
              {endYear}. Para calcular otro, cámbielo en el filtro Ciclo.
            </p>
          )}
          <p>
            El cálculo se hará únicamente para los colaboradores de la sucursal
            que seleccione.
          </p>
          <div className="text-left">
            <Dropdown
              label="Sucursal"
              appearance="dark"
              placeholder={
                GetBranchesQuery.isLoading
                  ? "Cargando sucursales..."
                  : "Seleccione una sucursal"
              }
              value={selectedBranchId}
              onChange={(value) => setSelectedBranchId(String(value ?? ""))}
              options={branchOptions}
              labelClassName={christmasBonusLabelClassName}
              valueClassName={christmasBonusLabelClassName}
              className={christmasBonusDropdownClassName}
            />
          </div>
        </div>
      </ConfirmModal>

      <Modal
        isOpen={isOpen && Boolean(result)}
        onClose={handleClose}
        variant="form"
        title="Resultado del cálculo de liquidación anual"
        size="4xl"
        panelClassName={[
          "!mx-2 !my-2 sm:!mx-4 sm:!my-6",
          "rounded-xl sm:!rounded-2xl !p-4 sm:!p-6",
          "max-h-[calc(100dvh-1rem)] overflow-y-auto sm:max-h-[calc(100dvh-3rem)]",
        ].join(" ")}
        contentClassName="flex min-h-0 flex-1 flex-col"
      >
        <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-5">
          {result && (
            <>
              <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <SummaryItem label="Ciclo" value={String(result.period_end_year)} />
                <SummaryItem
                  label="Fecha de corte"
                  value={formatDate(result.cutoff_date) || "—"}
                />
                <SummaryItem
                  label="Liquidaciones calculadas"
                  value={String(result.calculated_count)}
                  highlight
                />
                <SummaryItem
                  label="Omitidas: ya pagadas"
                  value={String(result.skipped_already_paid_count)}
                />
                <SummaryItem
                  label="Omitidas: no elegibles"
                  value={String(result.skipped_ineligible_count)}
                />
                <SummaryItem
                  label="Omitidas: cubiertas por finiquito"
                  value={String(result.skipped_covered_by_liquidation_count)}
                />
                <SummaryItem
                  label="Omitidas: error de datos"
                  value={String(result.skipped_data_error_count)}
                />
              </dl>

              <SettlementTotals
                totalGrossEntitlement={result.total_gross_entitlement}
                totalAdvancesPaid={result.total_advances_paid}
                totalChildSupportWithholding={result.total_child_support_withholding}
                totalAmountToPay={result.total_amount_to_pay}
              />

              <SkippedGroups groups={skippedGroups} />
            </>
          )}

          <ModalFooter>
            <Button
              type="button"
              size="giant"
              label="Cerrar"
              className={`${christmasBonusPrimaryButtonClassName} w-auto!`}
              icon={<CheckIcon size={20} />}
              isHiddenLabelOnMobile
              onClick={handleClose}
            />
          </ModalFooter>
        </div>
      </Modal>
    </>
  );
};
