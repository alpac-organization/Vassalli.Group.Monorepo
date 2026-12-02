import { Alert, Pagination } from "@alpac/design-system";
import { useCallback, useMemo, useState } from "react";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import type { DepreciationPeriodResponse } from "@app/modules/payroll/domain/ApiContract/Responses/depreciation-responses/depreciation-period.response";
import type { DepreciationPeriodStatusEnum } from "@app/modules/payroll/domain/enums/depreciation-enums/depreciation.enum";
import { useDepreciation } from "@app/modules/payroll/ui/hooks/depreciation/useDepreciation";
import { DepreciationFilters } from "@app/modules/payroll/ui/pages/depreciation-management/components/depreciation-filters/depreciation-filters";
import { OpenPeriodModal } from "@app/modules/payroll/ui/pages/depreciation-management/components/open-period-modal/open-period-modal";
import { PeriodDetailsModal } from "@app/modules/payroll/ui/pages/depreciation-management/components/period-details-modal/period-details-modal";
import { PeriodsTable } from "@app/modules/payroll/ui/pages/depreciation-management/components/periods-table/periods-table";
import {
  ALL_OPTION_VALUE,
  DEPRECIATION_PAGE_SIZE,
  PERIOD_STATUS_FILTER_OPTIONS,
} from "@app/modules/payroll/ui/pages/depreciation-management/utils/depreciation-management.constants";
import { formatPeriodLabel } from "@app/modules/payroll/ui/pages/depreciation-management/utils/depreciation-management.utils";
import type {
  DepreciationFilterValues,
  DepreciationTabProps,
} from "@app/modules/payroll/ui/pages/depreciation-management/utils/depreciation-management.types";
import {
  cancelConfirmExitClass,
  disciplinaryApproveButtonClassName,
} from "@app/modules/payroll/ui/pages/disciplinary-management/utils/disciplinary-managment.variants";
import { ConfirmModal } from "@app/shared/components/confirm-modal/confirm-modal";
import { Loader } from "@app/shared/components/loaders/loader";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import { useMappedError } from "@app/shared/hooks/useMappedError";
import { useUserStore } from "@app/shared/stores/useUserStore";

type PeriodFilters = Pick<DepreciationFilterValues, "status">;

const EMPTY_FILTERS: PeriodFilters = {
  status: ALL_OPTION_VALUE,
};

export const PeriodsTab = ({
  branchOptions,
  branchId,
  onBranchChange,
}: DepreciationTabProps) => {
  const { companyId, moduleCode } = useUserStore();
  const { getMappedError } = useMappedError();
  const { AlertComponent, handleRequestSuccess, handleRequestError } =
    useAlertState();

  const [pageNumber, setPageNumber] = useState(1);
  const [appliedFilters, setAppliedFilters] =
    useState<PeriodFilters>(EMPTY_FILTERS);
  const [isOpenPeriodModal, setIsOpenPeriodModal] = useState(false);
  const [detailPeriodId, setDetailPeriodId] = useState<string | null>(null);
  const [periodToClose, setPeriodToClose] =
    useState<DepreciationPeriodResponse | null>(null);

  const periodsPayload = useMemo(
    () =>
      branchId
        ? {
            company_id: companyId,
            module_code: moduleCode,
            branch_id: branchId,
            page_number: pageNumber,
            page_size: DEPRECIATION_PAGE_SIZE,
            ...(appliedFilters.status !== ALL_OPTION_VALUE && {
              status: appliedFilters.status as DepreciationPeriodStatusEnum,
            }),
          }
        : undefined,
    [companyId, moduleCode, branchId, pageNumber, appliedFilters],
  );

  const { GetBranchPeriods, ClosePeriod } = useDepreciation({ periodsPayload });

  const periods = useMemo(
    () => GetBranchPeriods.data?.data ?? [],
    [GetBranchPeriods.data],
  );

  const detailPeriod = useMemo(
    () =>
      periods.find((period) => period.depreciation_period_id === detailPeriodId) ??
      null,
    [periods, detailPeriodId],
  );

  const handleApplyFilters = useCallback(
    ({ branch_id, status }: DepreciationFilterValues) => {
      onBranchChange(branch_id);
      setAppliedFilters({ status });
      setPageNumber(1);
    },
    [onBranchChange],
  );

  const handleClearFilters = useCallback(() => {
    setAppliedFilters(EMPTY_FILTERS);
    setPageNumber(1);
  }, []);

  const handleViewDetail = useCallback((period: DepreciationPeriodResponse) => {
    setDetailPeriodId(period.depreciation_period_id);
  }, []);

  const handleConfirmClose = useCallback(async () => {
    if (!periodToClose) return;

    try {
      await ClosePeriod.mutateAsync({
        company_id: companyId,
        module_code: moduleCode,
        period_id: periodToClose.depreciation_period_id,
      });
      handleRequestSuccess(
        `Período ${formatPeriodLabel(periodToClose.year, periodToClose.month)} cerrado exitosamente`,
      );
    } catch (error) {
      handleRequestError(getMappedError(error as ApiErrorResponse).description);
    } finally {
      setPeriodToClose(null);
    }
  }, [
    ClosePeriod,
    companyId,
    getMappedError,
    handleRequestError,
    handleRequestSuccess,
    moduleCode,
    periodToClose,
  ]);

  const listErrorDescription = GetBranchPeriods.error
    ? getMappedError(GetBranchPeriods.error).description
    : null;

  return (
    <div className="flex flex-col gap-4">
      {(GetBranchPeriods.isLoading || GetBranchPeriods.isFetching) && (
        <Loader title="Cargando períodos de depreciación..." />
      )}

      <DepreciationFilters
        description="Filtra los períodos por sucursal y estado"
        registerLabel="Abrir período"
        branchOptions={branchOptions}
        statusOptions={PERIOD_STATUS_FILTER_OPTIONS}
        branchId={branchId}
        onApply={handleApplyFilters}
        onClear={handleClearFilters}
        onRegister={() => setIsOpenPeriodModal(true)}
      />

      {listErrorDescription && (
        <Alert type="error" title="Error" message={listErrorDescription} />
      )}

      <PeriodsTable
        data={periods}
        onViewDetail={handleViewDetail}
        onClosePeriod={setPeriodToClose}
        pagination={
          <Pagination
            currentPage={GetBranchPeriods.data?.page_number ?? pageNumber}
            pageSize={GetBranchPeriods.data?.page_size ?? DEPRECIATION_PAGE_SIZE}
            totalRecords={GetBranchPeriods.data?.total ?? 0}
            onPageChange={setPageNumber}
            disabled={GetBranchPeriods.isFetching}
          />
        }
      />

      <OpenPeriodModal
        isOpen={isOpenPeriodModal}
        onClose={() => setIsOpenPeriodModal(false)}
        branchOptions={branchOptions}
        branchId={branchId}
        onRequestSuccess={handleRequestSuccess}
        onRequestError={handleRequestError}
      />

      <PeriodDetailsModal
        isOpen={detailPeriodId !== null}
        onClose={() => setDetailPeriodId(null)}
        period={detailPeriod}
      />

      <ConfirmModal
        isOpen={periodToClose !== null}
        type="APPROVE"
        variant="warning"
        title="¿Está seguro de cerrar este período?"
        buttonActionLabel="Cerrar período"
        buttonActionClass={disciplinaryApproveButtonClassName}
        buttonCancelClass={cancelConfirmExitClass}
        isLoading={ClosePeriod.isPending}
        disabled={ClosePeriod.isPending}
        onClose={() => setPeriodToClose(null)}
        handleFinalAction={() => {
          void handleConfirmClose();
        }}
      >
        {periodToClose && (
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Se cerrará el período{" "}
            <strong>{formatPeriodLabel(periodToClose.year, periodToClose.month)}</strong>{" "}
            de {periodToClose.branch_name}. Un período cerrado no se puede reabrir;
            después solo se podrá confirmar el pago de los pagos aprobados.
          </p>
        )}
      </ConfirmModal>

      {AlertComponent}
    </div>
  );
};
