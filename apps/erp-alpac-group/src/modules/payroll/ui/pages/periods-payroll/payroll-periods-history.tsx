import { useMemo } from "react";
import { Breadcrumb, Button } from "@alpac/design-system";
import { Loader } from "@app/shared/components/loaders/loader";
import { useNavigate, useParams } from "react-router-dom";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useMediaQuery } from "@app/shared/hooks/useMediaQuery";
import { useCompanies } from "@app/modules/auth/ui/hooks/useCompanies";
import { usePayrollPeriodsHistory } from "@app/modules/payroll/ui/hooks/payroll/usePayrollPeriodsHistory";
import { usePayrollSelection } from "@app/modules/payroll/ui/hooks/payroll/usePayrollSelection";
import { PayrollSelectionModal } from "@app/modules/payroll/ui/pages/nomina/components/payroll-branch-type-modals/payroll-selection-modal";
import { VirtualPayrollList } from "@app/modules/payroll/ui/pages/periods-payroll/components/virtual-payroll-list/virtual-payroll-list";
import { PayrollPeriodsSummary } from "@app/modules/payroll/ui/pages/periods-payroll/components/payroll-periods-summary/payroll-periods-summary";
import { PayrollPeriodsResultsHeader } from "@app/modules/payroll/ui/pages/periods-payroll/components/payroll-periods-results-header/payroll-periods-results-header";
import type { PayrollPeriodSummaryStatItem } from "@app/modules/payroll/ui/pages/periods-payroll/components/payroll-periods-summary/payroll-periods-summary.types";
import {
  countPeriodsInYear,
  formatPeriodsCount,
} from "@app/modules/payroll/ui/pages/periods-payroll/utils/payroll-periods-year-count";
import { PAYROLL_TYPE_LABELS } from "@app/modules/payroll/domain/enums/payroll-enums/payroll-enum";
import { AlertCircle, History } from "lucide-react";

const LIST_ROW_HEIGHT = 200;
const PERIODS_PAGE_SIZE = 10;
const MOBILE_LAYOUT_QUERY = "(max-width: 767px)";

export function PayrollPeriodsHistoryPage() {
  const navigate = useNavigate();
  const { alias_company } = useParams();
  const { companyId, moduleCode } = useUserStore();
  const { GetBranchesQuery: branchesQuery } = useCompanies(
    companyId ? { company_id: companyId } : undefined,
  );
  const isMobileLayout = useMediaQuery(MOBILE_LAYOUT_QUERY);

  const {
    selectedPayrollType,
    selectedBranch,
    selectedBranchName,
    tempSelectedType,
    tempSelectedBranch,
    setTempSelectedType,
    selectTempBranch,
    isPayrollSelectionModalOpen,
    selectionHydrated,
    hasSelection,
    branchOptions,
    openSelectionModal,
    closeSelectionModal,
    confirmSelection,
  } = usePayrollSelection({
    companyId,
    moduleCode,
    branches: branchesQuery.data,
    branchesPending: branchesQuery.isPending,
  });

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, isError } =
    usePayrollPeriodsHistory({
      payload: {
        companie_id: companyId,
        module_code: moduleCode,
        type: selectedPayrollType ?? "None",
        branch_id: selectedBranch ?? "",
        page_size: PERIODS_PAGE_SIZE,
      },
      enabled: hasSelection,
    });

  const allItems = useMemo(() => data?.pages.flat() ?? [], [data]);
  const hasMore = Boolean(hasNextPage);

  const summaryStats = useMemo<PayrollPeriodSummaryStatItem[]>(() => {
    const currentYear = new Date().getFullYear();
    const { count, isExact } = countPeriodsInYear(
      allItems,
      currentYear,
      hasMore,
    );

    return [
      {
        id: "closed-periods",
        icon: History,
        iconContainerClassName: "bg-blue-500/10 dark:bg-blue-500/10",
        iconClassName: "text-blue-500 dark:text-blue-400",
        label: "Periodos cerrados",
        value: allItems.length > 0 ? formatPeriodsCount(count, isExact) : "—",
        subLabel: `En ${currentYear}`,
      },
    ];
  }, [allItems, hasMore]);

  const periodTypeLabel = selectedPayrollType
    ? (PAYROLL_TYPE_LABELS[
        selectedPayrollType as keyof typeof PAYROLL_TYPE_LABELS
      ] ?? selectedPayrollType)
    : "";

  const handleSelectionModalClose = () => {
    if (!hasSelection) {
      navigate("/dashboard");
    } else {
      closeSelectionModal();
    }
  };

  return (
    <div className="flex min-h-0 flex-col gap-3 sm:gap-4 max-md:h-auto md:h-[calc(100vh-100px)]">
      <PayrollSelectionModal
        isOpen={
          selectionHydrated && (isPayrollSelectionModalOpen || !hasSelection)
        }
        onClose={handleSelectionModalClose}
        branchOptions={branchOptions}
        branch={tempSelectedBranch}
        type={tempSelectedType}
        onBranchChange={selectTempBranch}
        onTypeChange={setTempSelectedType}
        onConfirm={confirmSelection}
      />

      <div className="flex justify-start">
        <Breadcrumb
          items={[
            {
              label: "Dashboard",
              url: `/${alias_company}/dashboard`,
              onClick: (url) => navigate(url),
            },
            {
              label: "Historial de periodos",
              url: `/${alias_company}/dashboard/payroll/historial-periodos-nomina`,
              onClick: (url) => navigate(url),
            },
          ]}
        />
      </div>

      <div className="flex flex-col items-start justify-between gap-3 border-b border-slate-200 pb-3 dark:border-neutral-700 sm:gap-4 sm:pb-4 md:flex-row md:items-end">
        <div className="min-w-0 pr-1">
          <h3 className="m-0 text-xl font-bold leading-tight text-slate-800 sm:text-2xl dark:text-white">
            Historial de Periodos de Nómina
          </h3>
          <p className="mt-1 text-xs leading-snug text-slate-500 sm:text-sm dark:text-slate-300">
            Visualiza de forma cronológica todos los periodos procesados
          </p>
        </div>
        <div className="w-full md:w-auto">
          {hasSelection && (
            <Button
              type="button"
              size="giant"
              label="Cambiar tipo de nómina y sucursal"
              onClick={openSelectionModal}
              className="w-full! md:w-auto! min-h-[40px]! px-4! text-center! text-[14px]! leading-snug! font-normal! rounded-md! text-white! bg-slate-500! dark:bg-slate-700!"
            />
          )}
        </div>
      </div>

      {hasSelection && !isLoading && (
        <PayrollPeriodsSummary stats={summaryStats} />
      )}

      {hasSelection && !isLoading && allItems.length > 0 && (
        <PayrollPeriodsResultsHeader
          totalPeriods={allItems.length}
          hasMore={hasMore}
          periodTypeLabel={periodTypeLabel}
          branchName={selectedBranchName ?? ""}
        />
      )}

      <div className="relative min-h-0 flex-1 overflow-hidden rounded-lg border border-slate-200 bg-slate-50/50 p-3 max-md:flex-none max-md:overflow-visible max-md:min-h-0 sm:rounded-xl sm:p-2 dark:border-neutral-800 dark:bg-[#15181e]/50">
        {!hasSelection && (
          <div className="flex items-center justify-center h-full text-slate-500 dark:text-slate-400">
            <p>
              Por favor, seleccione primero la sucursal y luego el tipo de
              nómina para ver el historial.
            </p>
          </div>
        )}

        {hasSelection && isLoading && (
          <Loader title="Cargando historial de periodos..." />
        )}

        {hasSelection && !isLoading && allItems.length === 0 && !isError && (
          <div className="flex items-center justify-center h-full text-slate-500 dark:text-slate-400">
            <div className="flex w-full max-w-2xl flex-col items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 sm:rounded-xl sm:p-6 dark:border-red-800 dark:bg-red-900/10">
              <div className="flex flex-wrap items-center justify-center gap-2 py-2 text-center text-sm font-medium text-red-600 sm:py-12 sm:text-base dark:text-red-400">
                <AlertCircle size={18} className="shrink-0 sm:h-5 sm:w-5" />
                <p>No se encontraron periodos de nómina para esta selección.</p>
              </div>
            </div>
          </div>
        )}

        {hasSelection && !isLoading && (allItems.length > 0 || isError) && (
          <VirtualPayrollList
            items={allItems}
            itemHeight={LIST_ROW_HEIGHT}
            hasNextPage={hasMore}
            isFetchingNextPage={isFetchingNextPage}
            isError={isError}
            fetchNextPage={fetchNextPage}
            isMobileLayout={isMobileLayout}
            className={isMobileLayout ? "w-full" : "h-full w-full"}
            selectedBranch={selectedBranch}
            selectedPayrollType={selectedPayrollType}
          />
        )}
      </div>
    </div>
  );
}
