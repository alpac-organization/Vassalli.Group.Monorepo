import { Button, Checkbox, Pagination } from "@alpac/design-system";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import type { GetSettlementsRequest } from "@app/modules/payroll/domain/ApiContract/Requests/christmas-bonus-requests/get-settlements.request";
import type { ChristmasBonusSettlementDto } from "@app/modules/payroll/domain/ApiContract/Responses/christmas-bonus-responses/christmas-bonus-settlement.response";
import type { ChristmasBonusSettlementStatusEnumMap } from "@app/modules/payroll/domain/enums/christmas-bonus-enums/christmas-bonus-settlement-status.enum";
import type { ChristmasBonusSettlementTypeEnumMap } from "@app/modules/payroll/domain/enums/christmas-bonus-enums/christmas-bonus-settlement-type.enum";
import { useChristmasBonusSettlement } from "@app/modules/payroll/ui/hooks/christmas-bonus/useChristmasBonusSettlement";
import { CalculateSettlementModal } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/calculate-settlement-modal/calculate-settlement-modal";
import { SettlementDetailModal } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/settlement-detail-modal/settlement-detail-modal";
import { PaySettlementModal } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/pay-settlement-modal/pay-settlement-modal";
import { PaySettlementsBatchModal } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/pay-settlements-batch-modal/pay-settlements-batch-modal";
import type { SettlementsTabProps } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/settlements-tab/settlements-tab.types";
import { SettlementsFilters } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/settlements-filters/settlements-filters";
import type { SettlementsFilterFormValues } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/settlements-filters/settlements-filters.types";
import { SettlementsTable } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/settlements-table/settlements-table";
import {
  christmasBonusPrimaryButtonClassName,
  christmasBonusSecondaryButtonClassName,
  CHRISTMAS_BONUS_PAGE_SIZE,
  SETTLEMENTS_DEFAULT_FILTERS,
} from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/christmas-bonus.variants";
import { useSettlementSelection } from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/use-settlement-selection";
import { Loader } from "@app/shared/components/loaders/loader";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import { useMappedError } from "@app/shared/hooks/useMappedError";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useCallback, useEffect, useMemo, useState } from "react";

type BatchModalState = { settlementIds?: string[]; minPaidAt?: string };

export const SettlementsTab = ({
  canPay,
  isCalculateOpen,
  onCalculateClose,
}: SettlementsTabProps) => {
  const { companyId, moduleCode } = useUserStore();
  const { getMappedError } = useMappedError();
  const { AlertComponent, handleRequestSuccess, handleRequestError } =
    useAlertState();

  const [pageNumber, setPageNumber] = useState(1);
  const [appliedFilters, setAppliedFilters] =
    useState<SettlementsFilterFormValues>(SETTLEMENTS_DEFAULT_FILTERS);

  const [payTarget, setPayTarget] = useState<ChristmasBonusSettlementDto | null>(
    null,
  );
  const [detailId, setDetailId] = useState<string | null>(null);
  const [batchModal, setBatchModal] = useState<BatchModalState | null>(null);

  const settlementsFilters = useMemo<GetSettlementsRequest>(
    () => ({
      company_id: companyId,
      module_code: moduleCode,
      page_number: pageNumber,
      page_size: CHRISTMAS_BONUS_PAGE_SIZE,
      ...(appliedFilters.full_name.trim() && {
        full_name: appliedFilters.full_name.trim(),
      }),
      ...(appliedFilters.identification_number.trim() && {
        identification_number: appliedFilters.identification_number.trim(),
      }),
      ...(appliedFilters.type !== "all" && {
        type: appliedFilters.type as ChristmasBonusSettlementTypeEnumMap,
      }),
      ...(appliedFilters.status !== "all" && {
        status: appliedFilters.status as ChristmasBonusSettlementStatusEnumMap,
      }),
    }),
    [companyId, moduleCode, pageNumber, appliedFilters],
  );

  const { GetSettlements } = useChristmasBonusSettlement({ settlementsFilters });

  const pageSettlements = useMemo(
    () => GetSettlements.data?.data ?? [],
    [GetSettlements.data],
  );
  const selection = useSettlementSelection(pageSettlements);

  useEffect(() => {
    if (!GetSettlements.error) return;

    const mapped = getMappedError(GetSettlements.error as unknown as ApiErrorResponse);
    handleRequestError(
      mapped.description || "No se pudo cargar la lista de pagos de aguinaldo.",
    );
  }, [GetSettlements.error, getMappedError, handleRequestError]);

  const handleApplyFilters = useCallback((values: SettlementsFilterFormValues) => {
    setAppliedFilters(values);
    setPageNumber(1);
  }, []);

  const handleClearFilters = useCallback(() => {
    setAppliedFilters(SETTLEMENTS_DEFAULT_FILTERS);
    setPageNumber(1);
  }, []);

  const handlePageChange = useCallback((page: number) => {
    setPageNumber(page);
  }, []);

  return (
    <div className="flex flex-col gap-4">
      {(GetSettlements.isLoading || GetSettlements.isFetching) && (
        <Loader title="Cargando pagos de aguinaldo..." />
      )}

      <SettlementsFilters onApply={handleApplyFilters} onClear={handleClearFilters} />

      {canPay && (
        <div className="flex flex-col gap-3 rounded-xl border border-slate-200 p-3 dark:border-neutral-700 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Checkbox
              label={`Seleccionar página (${selection.pageSelectableCount})`}
              labelClassName="text-sm whitespace-nowrap"
              checked={selection.allPageSelected}
              disabled={selection.pageSelectableCount === 0}
              onChange={selection.togglePage}
            />
            <span className="text-sm text-slate-700 dark:text-slate-300">
              {selection.selectedCount} seleccionada(s)
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:flex sm:flex-wrap sm:justify-end">
            {selection.selectedCount > 0 && (
              <Button
                type="button"
                size="giant"
                label="Limpiar selección"
                className={`${christmasBonusSecondaryButtonClassName} sm:w-auto!`}
                onClick={selection.clear}
              />
            )}
            <Button
              type="button"
              size="giant"
              label={`Pagar seleccionadas (${selection.selectedCount})`}
              className={`${christmasBonusPrimaryButtonClassName} sm:w-auto!`}
              disabled={selection.selectedCount === 0}
              onClick={() =>
                setBatchModal({
                  settlementIds: selection.selectedIds,
                  minPaidAt: selection.maxCutoffDate,
                })
              }
            />
            <Button
              type="button"
              size="giant"
              label="Pagar todas del ciclo"
              className={`${christmasBonusSecondaryButtonClassName} sm:w-auto!`}
              onClick={() => setBatchModal({})}
            />
          </div>
        </div>
      )}

      <SettlementsTable
        data={pageSettlements}
        canPay={canPay}
        isSelected={selection.isSelected}
        onToggle={selection.toggle}
        onPay={setPayTarget}
        onViewDetail={(settlement) => setDetailId(settlement.id)}
        pagination={
          <Pagination
            currentPage={GetSettlements.data?.page_number ?? pageNumber}
            pageSize={GetSettlements.data?.page_size ?? CHRISTMAS_BONUS_PAGE_SIZE}
            totalRecords={GetSettlements.data?.total ?? 0}
            onPageChange={handlePageChange}
            disabled={GetSettlements.isFetching}
          />
        }
      />

      <CalculateSettlementModal
        isOpen={isCalculateOpen}
        onClose={onCalculateClose}
        onRequestError={handleRequestError}
      />

      {detailId && (
        <SettlementDetailModal
          key={detailId}
          settlementId={detailId}
          onClose={() => setDetailId(null)}
          onRequestError={handleRequestError}
        />
      )}

      {payTarget && (
        <PaySettlementModal
          key={payTarget.id}
          settlement={payTarget}
          onClose={() => setPayTarget(null)}
          onRequestError={handleRequestError}
        />
      )}

      {batchModal && (
        <PaySettlementsBatchModal
          settlementIds={batchModal.settlementIds}
          minPaidAt={batchModal.minPaidAt}
          onClose={() => setBatchModal(null)}
          onPaid={() => {
            selection.clear();
            handleRequestSuccess("Pago masivo de aguinaldo procesado");
          }}
          onRequestError={handleRequestError}
        />
      )}

      {AlertComponent}
    </div>
  );
};
