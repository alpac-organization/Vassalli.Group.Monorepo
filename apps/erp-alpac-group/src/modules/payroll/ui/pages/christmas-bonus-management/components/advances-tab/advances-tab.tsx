import { Pagination } from "@alpac/design-system";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import type { GetAdvancesRequest } from "@app/modules/payroll/domain/ApiContract/Requests/christmas-bonus-requests/get-advances.request";
import type { ChristmasBonusAdvanceStatusEnumMap } from "@app/modules/payroll/domain/enums/christmas-bonus-enums/christmas-bonus-advance-status.enum";
import { useChristmasBonusAdvance } from "@app/modules/payroll/ui/hooks/christmas-bonus/useChristmasBonusAdvance";
import { AdvancesFilters } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/advances-filters/advances-filters";
import type { AdvancesFilterFormValues } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/advances-filters/advances-filters.types";
import type { AdvancesTabProps } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/advances-tab/advances-tab.types";
import { AdvancesTable } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/advances-table/advances-table";
import { RequestAdvanceModal } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/request-advance-modal/request-advance-modal";
import {
  ADVANCES_DEFAULT_FILTERS,
  CHRISTMAS_BONUS_PAGE_SIZE,
} from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/christmas-bonus.variants";
import { Loader } from "@app/shared/components/loaders/loader";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import { useMappedError } from "@app/shared/hooks/useMappedError";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useCallback, useEffect, useMemo, useState } from "react";

export const AdvancesTab = ({
  isRequestOpen,
  onRequestClose,
}: AdvancesTabProps) => {
  const { companyId, moduleCode } = useUserStore();
  const { getMappedError } = useMappedError();
  const { AlertComponent, handleRequestSuccess, handleRequestError } =
    useAlertState();

  const [pageNumber, setPageNumber] = useState(1);
  const [appliedFilters, setAppliedFilters] =
    useState<AdvancesFilterFormValues>(ADVANCES_DEFAULT_FILTERS);

  const advancesFilters = useMemo<GetAdvancesRequest>(
    () => ({
      company_id: companyId,
      module_code: moduleCode,
      page_number: pageNumber,
      page_size: CHRISTMAS_BONUS_PAGE_SIZE,
      ...(appliedFilters.identification_number.trim() && {
        identification_number: appliedFilters.identification_number.trim(),
      }),
      ...(appliedFilters.branch_id !== "all" && {
        branch_id: appliedFilters.branch_id,
      }),
      ...(appliedFilters.status !== "all" && {
        status: appliedFilters.status as ChristmasBonusAdvanceStatusEnumMap,
      }),
    }),
    [companyId, moduleCode, pageNumber, appliedFilters],
  );

  const { GetAdvances } = useChristmasBonusAdvance({ advancesFilters });

  useEffect(() => {
    if (!GetAdvances.error) return;

    const mapped = getMappedError(GetAdvances.error as unknown as ApiErrorResponse);
    handleRequestError(
      mapped.description || "No se pudo cargar la lista de adelantos.",
    );
  }, [GetAdvances.error, getMappedError, handleRequestError]);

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

      <AdvancesFilters onApply={handleApplyFilters} onClear={handleClearFilters} />

      <AdvancesTable
        data={GetAdvances.data?.data ?? []}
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

      <RequestAdvanceModal
        isOpen={isRequestOpen}
        onClose={onRequestClose}
        onRequestSuccess={handleRequestSuccess}
        onRequestError={handleRequestError}
      />

      {AlertComponent}
    </div>
  );
};
