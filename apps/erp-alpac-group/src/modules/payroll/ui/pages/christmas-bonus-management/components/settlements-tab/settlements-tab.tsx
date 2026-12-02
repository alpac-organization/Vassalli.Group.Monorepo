import { Pagination } from "@alpac/design-system";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import type { GetSettlementsRequest } from "@app/modules/payroll/domain/ApiContract/Requests/christmas-bonus-requests/get-settlements.request";
import type { ChristmasBonusSettlementStatusEnumMap } from "@app/modules/payroll/domain/enums/christmas-bonus-enums/christmas-bonus-settlement-status.enum";
import type { ChristmasBonusSettlementTypeEnumMap } from "@app/modules/payroll/domain/enums/christmas-bonus-enums/christmas-bonus-settlement-type.enum";
import { useChristmasBonusSettlement } from "@app/modules/payroll/ui/hooks/christmas-bonus/useChristmasBonusSettlement";
import { SettlementsFilters } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/settlements-filters/settlements-filters";
import type { SettlementsFilterFormValues } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/settlements-filters/settlements-filters.types";
import { SettlementsTable } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/settlements-table/settlements-table";
import {
  CHRISTMAS_BONUS_PAGE_SIZE,
  SETTLEMENTS_DEFAULT_FILTERS,
} from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/christmas-bonus.variants";
import { Loader } from "@app/shared/components/loaders/loader";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import { useMappedError } from "@app/shared/hooks/useMappedError";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useCallback, useEffect, useMemo, useState } from "react";

export const SettlementsTab = () => {
  const { companyId, moduleCode } = useUserStore();
  const { getMappedError } = useMappedError();
  const { AlertComponent, handleRequestError } = useAlertState();

  const [pageNumber, setPageNumber] = useState(1);
  const [appliedFilters, setAppliedFilters] =
    useState<SettlementsFilterFormValues>(SETTLEMENTS_DEFAULT_FILTERS);

  const settlementsFilters = useMemo<GetSettlementsRequest>(
    () => ({
      company_id: companyId,
      module_code: moduleCode,
      page_number: pageNumber,
      page_size: CHRISTMAS_BONUS_PAGE_SIZE,
      ...(appliedFilters.identification_number.trim() && {
        identification_number: appliedFilters.identification_number.trim(),
      }),
      ...(appliedFilters.period_end_year !== "all" && {
        period_end_year: Number(appliedFilters.period_end_year),
      }),
      ...(appliedFilters.branch_id !== "all" && {
        branch_id: appliedFilters.branch_id,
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

      <SettlementsTable
        data={GetSettlements.data?.data ?? []}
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

      {AlertComponent}
    </div>
  );
};
