import { useCallback } from "react";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import type { ChristmasBonusSettlementTypeEnumMap } from "@app/modules/payroll/domain/enums/christmas-bonus-enums/christmas-bonus-settlement-type.enum";
import type { ChristmasBonusSettlementStatusEnumMap } from "@app/modules/payroll/domain/enums/christmas-bonus-enums/christmas-bonus-settlement-status.enum";
import { fetchAllChristmasBonusSettlements } from "@app/modules/payroll/ui/hooks/christmas-bonus/useChristmasBonusSettlement";
import type { SettlementsFilterFormValues } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/settlements-filters/settlements-filters.types";
import { exportChristmasBonusSettlementsExcel } from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/export-christmas-bonus-excel";
import { buildSettlementsFilterItems } from "@app/modules/payroll/ui/pages/christmas-bonus-management/reports/christmas-bonus-filter-summary";
import { useCompanyStore } from "@app/shared/stores/useCompanyStore";
import { useMappedError } from "@app/shared/hooks/useMappedError";
import { useUserStore } from "@app/shared/stores/useUserStore";

type UseSettlementsExcelExportProps = {
  filters: SettlementsFilterFormValues;
  branchId?: string;
  branchLabel?: string;
  isReady: boolean;
  onError: (message: string) => void;
};

export function useSettlementsExcelExport({
  filters,
  branchId,
  branchLabel,
  isReady,
  onError,
}: UseSettlementsExcelExportProps) {
  const { companyId, moduleCode } = useUserStore();
  const { urlImage } = useCompanyStore();
  const { getMappedError } = useMappedError();

  return useCallback(async () => {
    if (!companyId || !moduleCode || !isReady) return;

    try {
      const fullName = filters.full_name.trim();
      const identification = filters.identification_number.trim();

      const rows = await fetchAllChristmasBonusSettlements({
        company_id: companyId,
        module_code: moduleCode,
        ...(fullName && { full_name: fullName }),
        ...(identification && { identification_number: identification }),
        ...(branchId && { branch_id: branchId }),
        ...(filters.period_end_year !== "all" && {
          period_end_year: Number(filters.period_end_year),
        }),
        ...(filters.type !== "all" && {
          type: filters.type as ChristmasBonusSettlementTypeEnumMap,
        }),
        ...(filters.status !== "all" && {
          status: filters.status as ChristmasBonusSettlementStatusEnumMap,
        }),
      });

      if (rows.length === 0) {
        onError("No hay registros de pago de aguinaldo para exportar.");
        return;
      }

      const summary = buildSettlementsFilterItems(filters, {
        branchId,
        branchLabel,
      })
        .map((item) => `${item.label}: ${item.value}`)
        .join("  |  ");

      await exportChristmasBonusSettlementsExcel({
        data: rows,
        filtersSummary: summary || "Todas las liquidaciones consultadas",
        logoUrl: urlImage,
      });
    } catch (error) {
      const mapped = getMappedError(error as unknown as ApiErrorResponse);
      onError(
        mapped.description || "No se pudo exportar el archivo Excel de aguinaldo.",
      );
    }
  }, [
    companyId,
    moduleCode,
    isReady,
    filters,
    branchId,
    branchLabel,
    urlImage,
    onError,
    getMappedError,
  ]);
}
