import { Button, Pagination } from "@alpac/design-system";
import { RoleEnum } from "@app/core/enums/role.enum";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import type { ChristmasBonusAdvanceDto } from "@app/modules/payroll/domain/ApiContract/Responses/christmas-bonus-responses/christmas-bonus-advance.response";
import type { GetAdvancesRequest } from "@app/modules/payroll/domain/ApiContract/Requests/christmas-bonus-requests/get-advances.request";
import type { ChristmasBonusAdvanceStatusEnumMap } from "@app/modules/payroll/domain/enums/christmas-bonus-enums/christmas-bonus-advance-status.enum";
import { useChristmasBonusAdvance } from "@app/modules/payroll/ui/hooks/christmas-bonus/useChristmasBonusAdvance";
import { AdvanceDetailModal } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/advance-detail-modal/advance-detail-modal";
import { PayAdvanceModal } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/pay-advance-modal/pay-advance-modal";
import { AdvancesFilters } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/advances-filters/advances-filters";
import type { AdvancesFilterFormValues } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/advances-filters/advances-filters.types";
import type { AdvancesTabProps } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/advances-tab/advances-tab.types";
import { AdvancesTable } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/advances-table/advances-table";
import { RequestAdvanceModal } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/request-advance-modal/request-advance-modal";
import { ChristmasBonusReportsModal } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/christmas-bonus-reports-modal/christmas-bonus-reports-modal";
import { buildAdvancesFilterItems, splitFilterItems } from "@app/modules/payroll/ui/pages/christmas-bonus-management/reports/christmas-bonus-filter-summary";
import type { ChristmasBonusReportOption, ChristmasBonusReportSelection } from "@app/modules/payroll/ui/pages/christmas-bonus-management/reports/christmas-bonus-reports.types";
import { useChristmasBonusReportRunner } from "@app/modules/payroll/ui/pages/christmas-bonus-management/reports/use-christmas-bonus-report-runner";
import { useChristmasBonusFilterOptions } from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/use-christmas-bonus-filter-options";
import { toAdvancesReportData } from "@app/modules/payroll/ui/pages/christmas-bonus-management/reports/christmas-bonus-report.utils";
import { getCurrentCycleStart } from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/christmas-bonus-cycle.utils";
import {
  ADVANCES_DEFAULT_FILTERS,
  christmasBonusPrimaryButtonClassName,
  christmasBonusSecondaryButtonClassName,
  CHRISTMAS_BONUS_PAGE_SIZE,
} from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/christmas-bonus.variants";
import { useChristmasBonusScope } from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/use-christmas-bonus-scope";
import { ConfirmModal } from "@app/shared/components/confirm-modal/confirm-modal";
import { Loader } from "@app/shared/components/loaders/loader";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import { useMappedError } from "@app/shared/hooks/useMappedError";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useCallback, useEffect, useMemo, useState } from "react";

export const AdvancesTab = ({
  isRequestOpen = false,
  onRequestClose,
  scopeToUser = false,
}: AdvancesTabProps) => {
  const { companyId, moduleCode, role, branchId, areaId } = useUserStore();
  const { isAdministrator, isSupervisor, canViewReports } =
    useChristmasBonusScope();
  const { branchOptions } = useChristmasBonusFilterOptions();
  const { getMappedError } = useMappedError();
  const { AlertComponent, handleRequestSuccess, handleRequestError } =
    useAlertState();

  const canManage = isAdministrator || role === RoleEnum.MANAGER;

  const isAreaScoped = scopeToUser && !isAdministrator && !isSupervisor;
  const isBranchScoped = isSupervisor || isAreaScoped;
  const isScopeReady =
    (!isBranchScoped || Boolean(branchId)) &&
    (!isAreaScoped || Boolean(areaId));

  const [detailId, setDetailId] = useState<string | null>(null);
  const [payTarget, setPayTarget] = useState<ChristmasBonusAdvanceDto | null>(null);
  const [approveTarget, setApproveTarget] =
    useState<ChristmasBonusAdvanceDto | null>(null);
  const [cancelTarget, setCancelTarget] =
    useState<ChristmasBonusAdvanceDto | null>(null);

  const currentCycleYear = getCurrentCycleStart().year() + 1;
  const [isReportsOpen, setIsReportsOpen] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [appliedFilters, setAppliedFilters] =
    useState<AdvancesFilterFormValues>(ADVANCES_DEFAULT_FILTERS);

  const advancesFilters = useMemo<GetAdvancesRequest>(
    () => ({
      company_id: companyId,
      module_code: moduleCode,
      page_number: isScopeReady ? pageNumber : undefined,
      page_size: CHRISTMAS_BONUS_PAGE_SIZE,
      ...(appliedFilters.branch_id !== "all" && {
        branch_id: appliedFilters.branch_id,
      }),
      ...(isBranchScoped && { branch_id: branchId }),
      ...(isAreaScoped && { area_id: areaId }),
      ...(appliedFilters.full_name.trim() && {
        full_name: appliedFilters.full_name.trim(),
      }),
      ...(appliedFilters.identification_number.trim() && {
        identification_number: appliedFilters.identification_number.trim(),
      }),
      ...(appliedFilters.status !== "all" && {
        status: appliedFilters.status as ChristmasBonusAdvanceStatusEnumMap,
      }),
    }),
    [
      companyId,
      moduleCode,
      pageNumber,
      appliedFilters,
      isBranchScoped,
      isAreaScoped,
      isScopeReady,
      branchId,
      areaId,
    ],
  );

  const { GetAdvances, ApproveAdvance, CancelAdvance } = useChristmasBonusAdvance({
    advancesFilters,
  });

  useEffect(() => {
    if (!GetAdvances.error) return;

    const mapped = getMappedError(GetAdvances.error as unknown as ApiErrorResponse);
    handleRequestError(
      mapped.description || "No se pudo cargar la lista de adelantos.",
    );
  }, [GetAdvances.error, getMappedError, handleRequestError]);

  const handleApprove = async () => {
    if (!approveTarget) return;

    try {
      await ApproveAdvance.mutateAsync({
        company_id: companyId,
        module_code: moduleCode,
        advance_id: approveTarget.id,
      });
      handleRequestSuccess("Adelanto de aguinaldo aprobado exitosamente");
    } catch (error) {
      const mapped = getMappedError(error as ApiErrorResponse);
      handleRequestError(
        mapped.description || "No se pudo aprobar el adelanto. Intente de nuevo.",
      );
    } finally {
      setApproveTarget(null);
    }
  };

  const handleCancel = async (reason?: string) => {
    if (!cancelTarget) return;

    try {
      await CancelAdvance.mutateAsync({
        company_id: companyId,
        module_code: moduleCode,
        advance_id: cancelTarget.id,
        cancellation_reason: (reason ?? "").trim(),
      });
      handleRequestSuccess("Adelanto de aguinaldo cancelado exitosamente");
    } catch (error) {
      const mapped = getMappedError(error as ApiErrorResponse);
      handleRequestError(
        mapped.description || "No se pudo cancelar el adelanto. Intente de nuevo.",
      );
    } finally {
      setCancelTarget(null);
    }
  };

  const reportBranchId = isBranchScoped
    ? (branchId ?? undefined)
    : appliedFilters.branch_id !== "all"
      ? appliedFilters.branch_id
      : undefined;
  const reportBranchLabel = branchOptions.find(
    (branch) => branch.value === reportBranchId,
  )?.label;

  const runReport = useChristmasBonusReportRunner(handleRequestError);

  const reportOptions = useMemo<ChristmasBonusReportOption[]>(
    () => [
      {
        id: "advances",
        label: "Adelantos de aguinaldo",
        description: "Adelantos de aguinaldo del ciclo actual.",
        formats: ["pdf", "excel"],
        ...splitFilterItems(
          [
            { key: "cycle", label: "Ciclo", value: String(currentCycleYear) },
            ...buildAdvancesFilterItems(appliedFilters, {
              branchId: reportBranchId,
              branchLabel: reportBranchLabel,
            }),
          ],
          ["cycle", "branch", "full_name", "identification", "status"],
        ),
      },
    ],
    [appliedFilters, reportBranchId, reportBranchLabel, currentCycleYear],
  );

  const handleGenerateReport = useCallback(
    async ({ formats }: ChristmasBonusReportSelection) => {
      await runReport({
        formats,
        request: {
          report_type: "ChristmasBonusAdvances",
          period_end_year: currentCycleYear,
          branch_id: reportBranchId,
          area_id: isAreaScoped ? (areaId ?? undefined) : undefined,
          full_name: appliedFilters.full_name.trim() || undefined,
          identification_number:
            appliedFilters.identification_number.trim() || undefined,
          advance_status:
            appliedFilters.status !== "all"
              ? (appliedFilters.status as ChristmasBonusAdvanceStatusEnumMap)
              : undefined,
        },
        toReportData: (response) =>
          response.christmas_bonus_advances
            ? toAdvancesReportData(response.christmas_bonus_advances)
            : null,
      });
    },
    [runReport, currentCycleYear, reportBranchId, isAreaScoped, areaId, appliedFilters],
  );

  const handleApplyFilters = useCallback((values: AdvancesFilterFormValues) => {
    setAppliedFilters(values);
    setPageNumber(1);
  }, []);

  const handleClearFilters = useCallback(() => {
    setAppliedFilters(ADVANCES_DEFAULT_FILTERS);
    setPageNumber(1);
  }, []);

  const handlePageChange = useCallback((page: number) => {
    setPageNumber(page);
  }, []);

  return (
    <div className="flex flex-col gap-4">
      {(GetAdvances.isLoading || GetAdvances.isFetching) && (
        <Loader title="Cargando adelantos de aguinaldo..." />
      )}

      <AdvancesFilters
        onApply={handleApplyFilters}
        onClear={handleClearFilters}
        showBranchFilter={isAdministrator}
      />

      {canViewReports && (
        <div className="flex justify-start">
          <Button
            type="button"
            size="giant"
            label="Generar reportes"
            styles={{ width: "max-content" }}
            className={christmasBonusSecondaryButtonClassName}
            disabled={!isScopeReady}
            onClick={() => setIsReportsOpen(true)}
          />
        </div>
      )}

      <AdvancesTable
        data={GetAdvances.data?.data ?? []}
        canApprove={isAdministrator}
        canPay={isAdministrator}
        canCancel={canManage}
        onViewDetail={(advance) => setDetailId(advance.id)}
        onApprove={setApproveTarget}
        onPay={setPayTarget}
        onCancel={setCancelTarget}
        pagination={
          <Pagination
            currentPage={GetAdvances.data?.page_number ?? pageNumber}
            pageSize={GetAdvances.data?.page_size ?? CHRISTMAS_BONUS_PAGE_SIZE}
            totalRecords={GetAdvances.data?.total ?? 0}
            onPageChange={handlePageChange}
            disabled={GetAdvances.isFetching}
          />
        }
      />

      {onRequestClose && (
        <RequestAdvanceModal
          isOpen={isRequestOpen}
          onClose={onRequestClose}
          onRequestSuccess={handleRequestSuccess}
          onRequestError={handleRequestError}
        />
      )}

      {detailId && (
        <AdvanceDetailModal
          key={detailId}
          advanceId={detailId}
          onClose={() => setDetailId(null)}
          onRequestError={handleRequestError}
        />
      )}

      {payTarget && (
        <PayAdvanceModal
          key={payTarget.id}
          advance={payTarget}
          onClose={() => setPayTarget(null)}
          onRequestSuccess={handleRequestSuccess}
          onRequestError={handleRequestError}
        />
      )}

      <ConfirmModal
        variant="warning"
        type="APPROVE"
        title="¿Está seguro de aprobar este adelanto de aguinaldo?"
        buttonActionLabel="Aprobar adelanto"
        buttonActionClass={christmasBonusPrimaryButtonClassName}
        buttonCancelClass={christmasBonusSecondaryButtonClassName}
        isOpen={Boolean(approveTarget)}
        onClose={() => setApproveTarget(null)}
        isLoading={ApproveAdvance.isPending}
        disabled={ApproveAdvance.isPending}
        handleFinalAction={() => {
          void handleApprove();
        }}
      />

      <ConfirmModal
        variant="warning"
        type="CANCEL"
        title="¿Está seguro de cancelar este adelanto de aguinaldo?"
        hasObservation
        isObservationRequired
        observationLabel="motivo de cancelación"
        buttonActionLabel="Cancelar adelanto"
        buttonActionClass={christmasBonusPrimaryButtonClassName}
        buttonCancelClass={christmasBonusSecondaryButtonClassName}
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        isLoading={CancelAdvance.isPending}
        disabled={CancelAdvance.isPending}
        handleFinalAction={(_, observation) => {
          void handleCancel(observation);
        }}
      />

      {canViewReports && (
        <ChristmasBonusReportsModal
          isOpen={isReportsOpen}
          onClose={() => setIsReportsOpen(false)}
          options={reportOptions}
          onConfirm={handleGenerateReport}
        />
      )}

      {AlertComponent}
    </div>
  );
};
