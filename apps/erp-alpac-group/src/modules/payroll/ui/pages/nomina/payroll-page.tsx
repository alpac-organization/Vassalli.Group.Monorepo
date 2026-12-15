import {
  Breadcrumb,
  useTheme,
  AnimatedAlertWrapper,
  Alert,
} from "@alpac/design-system";
import { m, LazyMotion } from "framer-motion";
import { useCallback, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useUserStore } from "@app/shared/stores/useUserStore";
import {
  usePayrollStatus,
  usePayrollDetails,
} from "@app/modules/payroll/ui/hooks/payroll/usePayroll";
import { Loader } from "@app/shared/components/loaders/loader";
import PayrollPageHeader from "@app/modules/payroll/ui/pages/nomina/components/payroll-page-header/payroll-page-header";
import PayrollFiltersBar from "@app/modules/payroll/ui/pages/nomina/components/payroll-filters/payroll-filtersbar";
import { PayrollTable } from "@app/modules/payroll/ui/pages/nomina/components/payroll-table/payroll-table";
import { PayrollOverview } from "@app/modules/payroll/ui/pages/nomina/components/payroll-overview/payroll-overview";
import { PayrollActionsBar } from "@app/modules/payroll/ui/pages/nomina/components/payroll-actions-bar/payroll-actions-bar";
import {
  PayrollRecordModals,
  type PayrollRecordModal,
} from "@app/modules/payroll/ui/pages/nomina/components/payroll-actions-bar/payroll-record-modals";
import {
  NoPayrollInProgress,
  PayrollStatusUnknown,
} from "@app/modules/payroll/ui/pages/nomina/components/payroll-empty-states/payroll-empty-states";
import { PayrollSelectionModal } from "@app/modules/payroll/ui/pages/nomina/components/payroll-branch-type-modals/payroll-selection-modal";
import { PayrollInitializeModal } from "@app/modules/payroll/ui/pages/nomina/components/payroll-branch-type-modals/payroll-initialize-modal";
import { PayrollStatusErrorModal } from "@app/modules/payroll/ui/pages/nomina/components/payroll-branch-type-modals/payroll-status-error-modal";
import { getSignaturesForPayroll } from "@app/modules/payroll/ui/pages/nomina/components/check-pdf/utils/getSignatures";
import { getPayrollColumns } from "@app/modules/payroll/ui/pages/nomina/components/payroll-table/utils/payroll-columns";
import { PAYROLL_PAGE_SIZE } from "@app/modules/payroll/ui/pages/nomina/constants/payroll.constants";
import { getPayrollReportOptions } from "@app/modules/payroll/ui/pages/nomina/constants/payroll-report-catalog";
import { buildPayrollReportFilters } from "@app/modules/payroll/ui/pages/nomina/utils/payroll-report-filters";
import { useCompanies } from "@app/modules/auth/ui/hooks/useCompanies";
import type { PayrollProcessRequest } from "@app/modules/payroll/domain/ApiContract/Requests/payroll-requests/payroll-process.request";
import type { PayrollRequest } from "@app/modules/payroll/domain/ApiContract/Requests/payroll-requests/payroll-request";
import type { PayrollItemResponse } from "@app/modules/payroll/domain/ApiContract/Responses/payroll-responses/get-payroll";
import { usePayrollReportFlow } from "@app/modules/payroll/ui/hooks/payroll/usePayrollReportFlow";
import { usePayrollTableFilters } from "@app/modules/payroll/ui/hooks/payroll/usePayrollTableFilters";
import { usePayrollDetailModal } from "@app/modules/payroll/ui/hooks/payroll/usePayrollDetailModal";
import { usePayrollSelection } from "@app/modules/payroll/ui/hooks/payroll/usePayrollSelection";
import { usePayrollColumnVisibility } from "@app/modules/payroll/ui/hooks/payroll/usePayrollColumnVisibility";
import { usePayrollInitialize } from "@app/modules/payroll/ui/hooks/payroll/usePayrollInitialize";
import { usePayrollFormalization } from "@app/modules/payroll/ui/hooks/payroll/usePayrollFormalization";
import { usePayrollCollaboratorsTemplate } from "@app/modules/payroll/ui/hooks/payroll/usePayrollCollaboratorsTemplate";
import { usePayrollCompanyLogo } from "@app/modules/payroll/ui/hooks/payroll/usePayrollCompanyLogo";
import { usePayrollStatusError } from "@app/modules/payroll/ui/hooks/payroll/usePayrollStatusError";
import {
  LazyModalDetailsPayroll,
  LazyPayrollGenerateReportsModal,
  MountOnFirstOpen,
} from "@app/modules/payroll/ui/pages/nomina/components/deferred-modals/deferred-modals";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import { useBaseUrl } from "@app/shared/hooks/useBaseUrl";

const EMPTY_ROWS: PayrollItemResponse[] = [];

const loadFeatures = () =>
  import("framer-motion").then((res) => res.domAnimation);

export function PayrollPage() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { baseUrl } = useBaseUrl();
  const { companyId, moduleCode, companyName } = useUserStore();
  const { GetBranchesQuery: branchesQuery, GetCompaniesQuery } = useCompanies(
    companyId ? { company_id: companyId } : undefined,
  );
  const companyLogoUrl = usePayrollCompanyLogo(
    GetCompaniesQuery?.data,
    companyId,
  );

  const {
    alertState,
    handleCloseAlert,
    handleRequestError,
    handleRequestSuccess,
  } = useAlertState();

  const {
    filters,
    pageNumber,
    setPageNumber,
    resetPage,
    applyFilters,
    clearFilters,
  } = usePayrollTableFilters();
  const detailModal = usePayrollDetailModal<PayrollItemResponse>();
  const selection = usePayrollSelection({
    companyId,
    moduleCode,
    branches: branchesQuery.data,
    branchesPending: branchesQuery.isPending,
    onSelectionConfirmed: resetPage,
  });
  const {
    selectedPayrollType,
    selectedBranch,
    selectedBranchName,
    hasSelection,
    openSelectionModal,
    closeSelectionModal,
  } = selection;

  const [recordModal, setRecordModal] = useState<PayrollRecordModal | null>(
    null,
  );
  const closeRecordModal = useCallback(() => setRecordModal(null), []);
  const openIncomeModal = useCallback(() => setRecordModal("income"), []);
  const openDeductionModal = useCallback(
    () => setRecordModal("deduction"),
    [],
  );
  const openPermissionModal = useCallback(
    () => setRecordModal("permission"),
    [],
  );

  const payrollColumnDefs = useMemo(
    () => getPayrollColumns(companyName),
    [companyName],
  );
  const [visibleKeys, setVisibleKeys] =
    usePayrollColumnVisibility(payrollColumnDefs);

  const payrollStatusQuery = usePayrollStatus({
    payload: {
      companie_id: companyId,
      module_code: moduleCode,
      branch_id: selectedBranch ?? "",
      payrol_type: selectedPayrollType ?? "Ordinary",
    } as PayrollProcessRequest,
    enabled: hasSelection,
  });
  const existPayrollInProgress =
    payrollStatusQuery.data?.exist_payroll_in_progress;

  const payrollDetailsQuery = usePayrollDetails({
    payload: {
      companie_id: companyId,
      module_code: moduleCode,
      type: selectedPayrollType ?? "None",
      branch_id: selectedBranch ?? "",
      identification_number: filters.identification || undefined,
      full_name: filters.fullName || undefined,
      area_id: filters.workArea || undefined,
      job_position_id: filters.jobPosition || undefined,
      page_number: pageNumber,
      page_size: PAYROLL_PAGE_SIZE,
    } as PayrollRequest,
    enabled: hasSelection && existPayrollInProgress === true,
  });
  const payrollData = payrollDetailsQuery.data;

  const statusFetchInFlight = hasSelection && payrollStatusQuery.isFetching;
  const detailsFetchInFlight =
    hasSelection &&
    existPayrollInProgress === true &&
    payrollDetailsQuery.isFetching;
  const displayedBranchName =
    payrollData?.branch_name?.trim() || selectedBranchName;

  const signatures = useMemo(
    () => getSignaturesForPayroll(companyName, displayedBranchName),
    [companyName, displayedBranchName],
  );

  const totalPayrollRecords = payrollData?.payroll_details?.total_items ?? 0;
  const hasPayrollData = totalPayrollRecords > 0;

  const payrollActionOptions = useMemo(
    () =>
      getPayrollReportOptions(
        "active",
        payrollData?.start_date,
        payrollData?.end_date,
      ),
    [payrollData?.start_date, payrollData?.end_date],
  );

  const statusError = usePayrollStatusError({
    hasSelection,
    isError: payrollStatusQuery.isError,
    isFetching: statusFetchInFlight,
  });

  const initialize = usePayrollInitialize({
    companyId,
    moduleCode,
    selectedType: selectedPayrollType,
    selectedBranch,
    onInitialized: selection.applySelection,
    onSuccess: handleRequestSuccess,
    onError: handleRequestError,
  });

  const formalization = usePayrollFormalization({
    companyId,
    moduleCode,
    payrollId: payrollData?.payroll_id,
    branch: selectedBranch,
    type: selectedPayrollType,
    onSuccess: handleRequestSuccess,
    onError: handleRequestError,
  });

  const collaboratorsTemplate = usePayrollCollaboratorsTemplate({
    companyId,
    moduleCode,
    type: selectedPayrollType,
    branch: selectedBranch,
    filters,
    totalRecords: totalPayrollRecords,
    branchName: displayedBranchName,
    onError: handleRequestError,
  });

  const reportFilters = useMemo(
    () =>
      buildPayrollReportFilters({
        payrollId: payrollData?.payroll_id,
        payrollType: selectedPayrollType,
        branchId: selectedBranch,
        areaId: filters.workArea,
        jobPositionId: filters.jobPosition,
        identificationNumber: filters.identification,
        fullName: filters.fullName,
      }),
    [
      payrollData?.payroll_id,
      selectedPayrollType,
      selectedBranch,
      filters.workArea,
      filters.jobPosition,
      filters.identification,
      filters.fullName,
    ],
  );

  const {
    openModal: handleOpenGenerateModal,
    isGenerating: isGeneratingReport,
    modalProps: reportModalProps,
  } = usePayrollReportFlow({
    companyId,
    moduleCode,
    companyName,
    filters: reportFilters,
    typePayroll: selectedPayrollType,
    branchName: displayedBranchName ?? undefined,
    startDate: payrollData?.start_date,
    endDate: payrollData?.end_date,
    visibleKeys,
    signatures,
    hasPayrollData,
    options: payrollActionOptions,
    onError: handleRequestError,
  });

  const handleSelectionModalClose = useCallback(() => {
    if (!hasSelection) {
      navigate("/dashboard");
    } else {
      closeSelectionModal();
    }
  }, [hasSelection, navigate, closeSelectionModal]);

  const handleOpenChangePayrollSelection = useCallback(() => {
    if (hasSelection) openSelectionModal();
  }, [hasSelection, openSelectionModal]);

  const { dismiss: dismissStatusError } = statusError;

  const handleOpenSelectionFromStatusError = useCallback(() => {
    dismissStatusError();
    openSelectionModal();
  }, [dismissStatusError, openSelectionModal]);

  const handleCloseStatusErrorModal = useCallback(() => {
    dismissStatusError();
    navigate("/dashboard");
  }, [dismissStatusError, navigate]);

  const { confirmSelection } = selection;
  const handleConfirmTypeSelection = useCallback(() => {
    if (confirmSelection()) void payrollStatusQuery.refetch();
  }, [confirmSelection, payrollStatusQuery]);

  const renderContent = () => {
    if (existPayrollInProgress === false) {
      return (
        <NoPayrollInProgress
          isInitializing={initialize.isPending}
          onInitialize={initialize.open}
          onChangeSelection={handleOpenChangePayrollSelection}
        />
      );
    }

    if (existPayrollInProgress === true) {
      return (
        <>
          <PayrollFiltersBar onApply={applyFilters} onClear={clearFilters} />
          <div className="flex flex-col">
            <PayrollTable
              rows={payrollData?.payroll_details?.items ?? EMPTY_ROWS}
              columns={payrollColumnDefs}
              currentPage={pageNumber}
              pageSize={PAYROLL_PAGE_SIZE}
              totalRecords={totalPayrollRecords}
              visibleKeys={visibleKeys}
              onVisibleKeysChange={setVisibleKeys}
              onPageChange={setPageNumber}
              onRowDoubleClick={detailModal.open}
              isPending={detailsFetchInFlight}
            />
          </div>
        </>
      );
    }

    if (!statusFetchInFlight) {
      return (
        <PayrollStatusUnknown
          onChangeSelection={handleOpenChangePayrollSelection}
        />
      );
    }

    return null;
  };

  return (
    <LazyMotion features={loadFeatures} strict>
      <MountOnFirstOpen isOpen={detailModal.isOpen}>
        <LazyModalDetailsPayroll
          isOpen={detailModal.isOpen}
          onClose={detailModal.close}
          payrollItem={detailModal.row}
          payrollId={payrollData?.payroll_id}
          payrollType={selectedPayrollType ?? "None"}
          />
      </MountOnFirstOpen>

      <MountOnFirstOpen isOpen={reportModalProps.isOpen}>
        <LazyPayrollGenerateReportsModal
          {...reportModalProps}
          appearance={theme === "dark" ? "dark" : "default"}
          confirmDisabled={!existPayrollInProgress}
          />
      </MountOnFirstOpen>

      <PayrollSelectionModal
        isOpen={
          selection.selectionHydrated &&
          (selection.isPayrollSelectionModalOpen || !hasSelection)
        }
        onClose={handleSelectionModalClose}
        branchOptions={selection.branchOptions}
        branch={selection.tempSelectedBranch}
        type={selection.tempSelectedType}
        onBranchChange={selection.selectTempBranch}
        onTypeChange={selection.setTempSelectedType}
        onConfirm={handleConfirmTypeSelection}
      />

      <PayrollInitializeModal
        isOpen={initialize.isOpen}
        isPending={initialize.isPending}
        onClose={initialize.close}
        branchOptions={selection.branchOptions}
        branch={initialize.branch}
        type={initialize.type}
        onBranchChange={initialize.selectBranch}
        onTypeChange={initialize.selectType}
        onConfirm={initialize.confirm}
      />

      <PayrollStatusErrorModal
        isOpen={statusError.isOpen}
        onClose={handleCloseStatusErrorModal}
        onChangeSelection={handleOpenSelectionFromStatusError}
      />

      <m.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col gap-4"
      >
        {(statusFetchInFlight || detailsFetchInFlight) && (
          <Loader
            title={
              statusFetchInFlight
                ? "Consultando proceso de nómina..."
                : "Cargando detalles de nómina..."
            }
          />
        )}

        <div className="flex justify-start">
          <Breadcrumb
            items={[
              {
                label: "Dashboard",
                url: `${baseUrl}/`,
                onClick: (url) => navigate(url),
              },
              {
                label: "Gestión de nómina",
                url: `${baseUrl}/payroll/gestion-nomina`,
                onClick: (url) => navigate(url),
              },
            ]}
          />
        </div>

        {existPayrollInProgress === true ? (
          <>
            <PayrollOverview
              logoSrc={companyLogoUrl}
              branchName={displayedBranchName}
              startDate={payrollData?.start_date}
              endDate={payrollData?.end_date}
              statusLoading={statusFetchInFlight}
              formalizeLoading={formalization.isPending}
              onConfirmFormalizacion={formalization.formalize}
              onChangeSelection={handleOpenChangePayrollSelection}
            />
            <PayrollActionsBar
              isGeneratingReport={isGeneratingReport}
              isDownloadingTemplate={collaboratorsTemplate.isDownloading}
              onGenerateReports={handleOpenGenerateModal}
              onRegisterIncome={openIncomeModal}
              onRegisterDeduction={openDeductionModal}
              onRegisterRequest={openPermissionModal}
              onDownloadTemplate={collaboratorsTemplate.download}
            />
          </>
        ) : (
          <PayrollPageHeader
            logoSrc={companyLogoUrl}
            logoAlt="logo grupo alpac"
            branchName={null}
            onRequestChangePayrollSelection={undefined}
          />
        )}

        {hasSelection && renderContent()}

        <PayrollRecordModals
          active={recordModal}
          payrollId={payrollData?.payroll_id ?? ""}
          branchId={selectedBranch ?? ""}
          onClose={closeRecordModal}
          onSuccess={handleRequestSuccess}
          onError={handleRequestError}
        />

        <AnimatedAlertWrapper open={!!alertState?.open}>
          <Alert
            type={alertState?.type || "info"}
            title={alertState?.title || ""}
            message={alertState?.message || ""}
            onClose={handleCloseAlert}
          />
        </AnimatedAlertWrapper>
      </m.div>
    </LazyMotion>
  );
}
