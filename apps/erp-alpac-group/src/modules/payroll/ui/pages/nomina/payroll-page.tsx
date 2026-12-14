import {
  Breadcrumb,
  useTheme,
  Modal,
  Button,
  Dropdown,
  AnimatedAlertWrapper,
  Alert,
} from "@alpac/design-system";
import { m, LazyMotion } from "framer-motion";
import { useCallback, useState, useMemo, useEffect } from "react";
import { getSignaturesForPayroll } from "@app/modules/payroll/ui/pages/nomina/components/check-pdf/utils/getSignatures";
const loadFeatures = () =>
  import("framer-motion").then((res) => res.domAnimation);
import { useNavigate } from "react-router-dom";
import { FileX } from "lucide-react";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useCompanyStore } from "@app/shared/stores/useCompanyStore";
import { payrollTypeOptions } from "@app/modules/payroll/ui/pages/nomina/constants/payroll.constants";
import {
  usePayrollStatus,
  usePayrollDetails,
  useInitializePayroll,
  useClosePayroll,
} from "@app/modules/payroll/ui/hooks/payroll/usePayroll";
import { Loader } from "@app/shared/components/loaders/loader";
import PayrollPageHeader from "@app/modules/payroll/ui/pages/nomina/components/payroll-page-header/payroll-page-header";
import PayrollCycleFormalization from "@app/modules/payroll/ui/pages/nomina/components/payroll-cycle-formalization/payroll-cycle-formalization";
import PayrollGenerateReportsModal from "@app/modules/payroll/ui/pages/nomina/components/payroll-generate-reports-modal/payroll-generate-reports-modal";
import PayrollFiltersBar from "@app/modules/payroll/ui/pages/nomina/components/payroll-filters/payroll-filtersbar";
import { PayrollTable } from "@app/modules/payroll/ui/pages/nomina/components/payroll-table/payroll-table";
import { useCompanies } from "@app/modules/auth/ui/hooks/useCompanies";
import type {
  PayrollProcessRequest,
  PayrollType,
} from "@app/modules/payroll/domain/ApiContract/Requests/payroll-requests/payroll-process.request";
import type { PayrollRequest } from "@app/modules/payroll/domain/ApiContract/Requests/payroll-requests/payroll-request";
import type { PayrollItemResponse } from "@app/modules/payroll/domain/ApiContract/Responses/payroll-responses/get-payroll";
import { httpHandler } from "@app/core/adapters/axiosAdapter";
import { PayrollServices } from "@app/modules/payroll/infrastructure/services/payroll-services/PayrollServices";
import { getPayrollColumns } from "@app/modules/payroll/ui/pages/nomina/components/payroll-table/utils/payroll-columns";
import { payrollColumns } from "@app/modules/payroll/ui/pages/nomina/components/payroll-table/utils/payroll-columns";
import type { InitializePayrollParams } from "@app/modules/payroll/domain/ApiContract/Requests/payroll-requests/payroll-initialize.request";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import type { PayrollActionValue } from "@app/modules/payroll/ui/pages/nomina/types/payroll-actions.types";
import type { StoredPayrollSelection } from "@app/modules/payroll/ui/pages/nomina/types/payroll.types";
import {
  PAYROLL_SELECTION_STORAGE_KEY,
  DROPDOWN_DISABLED_TRIGGER_CLASS,
} from "@app/modules/payroll/ui/pages/nomina/constants/payroll.constants";
import { usePayrollReportActions } from "@app/modules/payroll/ui/hooks/payroll/usePayrollReportActions";
import { buildPayrollReportFilters } from "@app/modules/payroll/ui/pages/nomina/utils/payroll-report-filters";
import { actionSupportsExcel } from "@app/modules/payroll/ui/pages/nomina/constants/payroll-generate-formats.constants";
import { isSelectablePayrollType } from "@app/modules/payroll/ui/pages/nomina/utils/payroll.utls";
import { CreateIncomeModal } from "@app/modules/payroll/ui/pages/nomina/components/incomes/create-income-modal/create-income-modal";
import { AddDeductionModal } from "@app/modules/payroll/ui/pages/nomina/components/deductions/add-deduction-modal/add-deduction-modal";
import { NewPermissionRequestModal } from "@app/modules/payroll/ui/pages/permissions/components/new-permission-request/new-permission-modal";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import { ModalDetailsPayroll } from "@app/modules/payroll/ui/pages/nomina/components/collaborator-details-payroll/modal-details-payroll";
import { exportCollaboratorsExcelTemplate } from "@app/modules/payroll/ui/pages/nomina/utils/export-collaborators-excel-template";
import { useBaseUrl } from "@app/shared/hooks/useBaseUrl";
import type { PayrollCollaboratorFilterFields } from "./components/payroll-filters/payroll-filtersbar.types";

export function PayrollPage() {
  const maxPageSize = 10;
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { companyId, moduleCode, companyName } = useUserStore();
  const { GetBranchesQuery: branchesQuery, GetCompaniesQuery } = useCompanies(
    companyId ? { company_id: companyId } : undefined,
  );
  const { baseUrl } = useBaseUrl();

  const companiesData = GetCompaniesQuery?.data;

  const currentCompanyImageUrl = useMemo(() => {
    if (!Array.isArray(companiesData)) return undefined;

    const company = companiesData.find((c) => c.company_id === companyId);

    if (company) {
      const url =
        theme === "dark" ? company.neutral_image_url : company.image_url;
      return url ? url : undefined;
    }

    const alpac = companiesData.find((c) => c.alias?.toLowerCase() === "alpac");
    const fallbackUrl =
      theme === "dark" ? alpac?.neutral_image_url : alpac?.image_url;
    return fallbackUrl ? fallbackUrl : undefined;
  }, [companiesData, companyId, theme]);

  useEffect(() => {
    if (Array.isArray(companiesData) && companyId) {
      const company = companiesData.find((c) => c.company_id === companyId);
      if (company) {
        useCompanyStore.setState({
          urlImage: company.image_url ?? "",
          neutralUrlImage: company.neutral_image_url ?? "",
        });
      }
    }
  }, [companiesData, companyId]);

  const [selectedPayrollType, setSelectedPayrollType] =
    useState<PayrollType | null>(null);
  const [tempSelectedType, setTempSelectedType] = useState<PayrollType | null>(
    null,
  );
  const [selectedBranch, setSelectedBranch] = useState<string | null>(null);
  const [tempSelectedBranch, setTempSelectedBranch] = useState<string | null>(
    null,
  );
  const [pageNumber, setPageNumber] = useState(1);
  const [isPayrollSelectionModalOpen, setIsPayrollSelectionModalOpen] =
    useState(false);
  const [selectionHydrated, setSelectionHydrated] = useState(false);
  const [selectedPayrollRow, setSelectedPayrollRow] =
    useState<PayrollItemResponse | null>(null);
  const [isPayrollDetailModalOpen, setIsPayrollDetailModalOpen] =
    useState(false);
  const [
    isPermissionApplicationModalOpen,
    setIsPermissionApplicationModalOpen,
  ] = useState(false);
  const [visibleKeys, setVisibleKeys] = useState<string[]>(() =>
    payrollColumns.map((col) => col.key as string),
  );
  const [timelineStartDate, setTimelineStartDate] = useState("");
  const [timelineEndDate, setTimelineEndDate] = useState("");
  const [
    isDownloadingCollaboratorsTemplate,
    setIsDownloadingCollaboratorsTemplate,
  ] = useState(false);
  const [identificationFilter, setIdentificationFilter] = useState("");
  const [fullNameFilter, setFullNameFilter] = useState("");
  const [workAreaFilter, setWorkAreaFilter] = useState<string | null>(null);
  const [jobPositionFilter, setJobPositionFilter] = useState<string | null>(
    null,
  );
  const [selectedAction, setSelectedAction] =
    useState<PayrollActionValue | null>(null);
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [generatePdfChecked, setGeneratePdfChecked] = useState(false);
  const [generateExcelChecked, setGenerateExcelChecked] = useState(false);
  const [isStatusErrorModalOpen, setIsStatusErrorModalOpen] = useState(false);
  const [isInitializeConfirmModalOpen, setIsInitializeConfirmModalOpen] =
    useState(false);
  const [initializeModalPayrollType, setInitializeModalPayrollType] =
    useState<PayrollType | null>(null);
  const [initializeModalBranch, setInitializeModalBranch] = useState<
    string | null
  >(null);
  const payrollColumnDefs = useMemo(
    () => getPayrollColumns(companyName),
    [companyName],
  );
  useEffect(() => {
    const allowedKeys = payrollColumnDefs.map((c) => c.key as string);
    const allowedSet = new Set(allowedKeys);
    setVisibleKeys((prev) => {
      const kept = prev.filter((k) => allowedSet.has(k));
      const additions = allowedKeys.filter((k) => !kept.includes(k));
      return [...kept, ...additions];
    });
  }, [payrollColumnDefs]);

  const [isIncomeModalOpen, setIsIncomeModalOpen] = useState(false);
  const [isDeductionModalOpen, setIsDeductionModalOpen] = useState(false);

  const {
    alertState,
    handleCloseAlert,
    handleRequestError,
    handleRequestSuccess,
  } = useAlertState();

  const handlePdfGenerationError = useCallback(
    (message: string) => {
      handleRequestError(message);
    },
    [handleRequestError],
  );

  const handleSelectionModalClose = useCallback(() => {
    if (selectedPayrollType === null || selectedBranch === null) {
      navigate("/dashboard");
    } else {
      setIsPayrollSelectionModalOpen(false);
    }
  }, [selectedPayrollType, selectedBranch, navigate]);

  const handleOpenChangePayrollSelection = useCallback(() => {
    if (selectedPayrollType !== null && selectedBranch !== null) {
      setTempSelectedBranch(null);
      setTempSelectedType(null);
      setIsPayrollSelectionModalOpen(true);
    }
  }, [selectedPayrollType, selectedBranch]);

  const handleOpenPayrollSelectionFromStatusError = useCallback(() => {
    setIsStatusErrorModalOpen(false);
    setTempSelectedBranch(null);
    setTempSelectedType(null);
    setIsPayrollSelectionModalOpen(true);
  }, []);

  const handleCloseStatusErrorModal = useCallback(() => {
    setIsStatusErrorModalOpen(false);
    navigate("/dashboard");
  }, [navigate]);

  const handleOpenPayrollDetailModal = useCallback(
    (row: PayrollItemResponse) => {
      setSelectedPayrollRow(row);
      setIsPayrollDetailModalOpen(true);
    },
    [],
  );

  const handleClosePayrollDetailModal = useCallback(() => {
    setIsPayrollDetailModalOpen(false);
    setSelectedPayrollRow(null);
  }, []);

  const handleOpenPermissionApplicationModal = useCallback(() => {
    setIsPermissionApplicationModalOpen(true);
  }, []);

  const selectionStorageKey = useMemo(() => {
    if (!companyId || !moduleCode) return null;
    return `${PAYROLL_SELECTION_STORAGE_KEY}:${companyId}:${moduleCode}`;
  }, [companyId, moduleCode]);

  const branchOptions = useMemo(
    () =>
      (branchesQuery.data ?? []).map((branch) => ({
        label: branch.branch_name,
        value: branch.branch_id,
      })),
    [branchesQuery.data],
  );

  useEffect(() => {
    if (selectionHydrated) return;
    if (!selectionStorageKey || branchesQuery.isPending) return;

    const storedSelectionRaw = localStorage.getItem(selectionStorageKey);
    if (!storedSelectionRaw) {
      setSelectionHydrated(true);
      return;
    }

    try {
      const parsed = JSON.parse(
        storedSelectionRaw,
      ) as Partial<StoredPayrollSelection>;
      const restoredType = parsed.type;
      const restoredBranch = parsed.branch_id;

      const hasValidType = isSelectablePayrollType(restoredType);
      const hasValidBranch =
        typeof restoredBranch === "string" &&
        branchOptions.some((branch) => branch.value === restoredBranch);

      if (!hasValidType || !hasValidBranch) {
        localStorage.removeItem(selectionStorageKey);
        setSelectionHydrated(true);
        return;
      }

      setSelectedPayrollType(restoredType);
      setSelectedBranch(restoredBranch);
      setTempSelectedType(restoredType);
      setTempSelectedBranch(restoredBranch);
      setIsPayrollSelectionModalOpen(false);
      setSelectionHydrated(true);
    } catch {
      localStorage.removeItem(selectionStorageKey);
      setSelectionHydrated(true);
    }
  }, [
    selectionStorageKey,
    branchOptions,
    branchesQuery.isPending,
    selectionHydrated,
  ]);

  const selectedBranchName =
    (branchesQuery.data ?? []).find(
      (branch) => branch.branch_id === selectedBranch,
    )?.branch_name ?? null;

  const payrollStatusQuery = usePayrollStatus({
    payload: {
      companie_id: companyId,
      module_code: moduleCode,
      branch_id: selectedBranch ?? "",
      payrol_type: selectedPayrollType ?? "Ordinary",
    } as PayrollProcessRequest,
    enabled: selectedPayrollType !== null && selectedBranch !== null,
  });

  const existPayrollInProgress =
    payrollStatusQuery.data?.exist_payroll_in_progress;

  const payrollDetailsQuery = usePayrollDetails({
    payload: {
      companie_id: companyId,
      module_code: moduleCode,
      type: selectedPayrollType ?? "None",
      branch_id: selectedBranch ?? "",
      identification_number: identificationFilter || undefined,
      full_name: fullNameFilter || undefined,
      area_id: workAreaFilter || undefined,
      job_position_id: jobPositionFilter || undefined,
      page_number: pageNumber,
      page_size: maxPageSize,
    } as PayrollRequest,
    enabled:
      selectedPayrollType !== null &&
      selectedBranch !== null &&
      existPayrollInProgress === true,
  });

  const { data: selectedOrdinaryPayroll } = payrollDetailsQuery;

  const statusFetchInFlight =
    selectedPayrollType !== null &&
    selectedBranch !== null &&
    payrollStatusQuery.isFetching;
  const detailsFetchInFlight =
    selectedPayrollType !== null &&
    selectedBranch !== null &&
    existPayrollInProgress === true &&
    payrollDetailsQuery.isFetching;
  const displayedBranchName =
    payrollDetailsQuery.data?.branch_name?.trim() || selectedBranchName;

  const signatures = useMemo(
    () => getSignaturesForPayroll(companyName, displayedBranchName),
    [companyName, displayedBranchName],
  );

  const hasCollaboratorsWithoutBankAccount = useMemo(() => {
    const items = payrollDetailsQuery.data?.payroll_details?.items ?? [];
    return items.some((item) => !item.collaborator?.bank_account?.trim());
  }, [payrollDetailsQuery.data]);
  const totalPayrollRecords =
    payrollDetailsQuery.data?.payroll_details?.total_items ?? 0;
  const hasPayrollData = totalPayrollRecords > 0;

  const payrollActionOptions = useMemo(() => {
    const options: { label: string; value: PayrollActionValue }[] = [
      { label: "Generar Reporte Nómina", value: "report" },
      { label: "Generar Recibos de Pago", value: "payment_receipts" },
      {
        label: "Generar Historial Acumulado",
        value: "accumulated_history",
      },
      { label: "Generar Reporte de Ingresos", value: "income_report" },
      { label: "Generar Reporte de Deducciones", value: "deduction_report" },
      {
        label: "Generar Control de Vacaciones",
        value: "vacation_control_report",
      },
      {
        label: "Generar Control de Vacaciones por Área",
        value: "vacation_control_area_report",
      },
      {
        label: "Generar Acumulado Vacaciones aguinaldo",
        value: "vacation_accrual_area_report",
      },
      {
        label: "Generar Descargue de vacaciones",
        value: "vacation_permissions_summary_report",
      },
      {
        label: "Generar  Nómina Consolidada por Área",
        value: "consolidated_area_report",
      },
      {
        label: "Generar Saldos por Cobrar a Empleados",
        value: "employee_receivables_report",
      },
      {
        label: "Generar Reporte BAC",
        value: "bac_report",
      },
      // {
      //   label: "Generar Acumulado de Vacaciones",
      //   value: "vacation_accruals_history",
      // },
    ];
    const startDate = payrollDetailsQuery.data?.start_date;
    const endDate = payrollDetailsQuery.data?.end_date;
    const startDay = startDate ? new Date(startDate).getUTCDate() : null;
    const endDay = endDate ? new Date(endDate).getUTCDate() : null;
    const PAYROLL_FIRST_PERIOD_END_DAY = 15;
    const PAYROLL_SECOND_PERIOD_START_DAY = 16;

    if (
      endDay === PAYROLL_FIRST_PERIOD_END_DAY ||
      startDay === PAYROLL_SECOND_PERIOD_START_DAY
    ) {
      const actionQuincenal: { label: string; value: PayrollActionValue }[] = [
        {
          label: "Generar Reporte Quincenal IR",
          value: "quincenal_ir_report",
        },
        {
          label: "Generar Reporte Quincenal INSS",
          value: "quincenal_inss_report",
        },
      ];
      actionQuincenal.forEach((option) => options.push(option));
    }

    if (startDay === PAYROLL_SECOND_PERIOD_START_DAY) {
      const actionMonthly: { label: string; value: PayrollActionValue }[] = [
        {
          label: "Generar Reporte Mensual IR",
          value: "monthly_ir_report",
        },
        {
          label: "Generar Reporte mensual INSS",
          value: "monthly_inss_report",
        },
        {
          label: "Generar Informe de Retenciones Mensual",
          value: "monthly_retention_report",
        },
      ];
      actionMonthly.forEach((option) => options.push(option));
    }
    if (hasCollaboratorsWithoutBankAccount && !detailsFetchInFlight) {
      options.push({
        label: "Generar Solicitudes de Pago",
        value: "payment_requests",
      });
    }

    options.push(
      {
        label: "Generar Reporte de Subsidios",
        value: "subsidies_report",
      },
      {
        label: "Generar Reporte de Indemnización (PDF)",
        value: "indemnification_report",
      },
      {
        label: "Generar Reporte de Purísima (PDF)",
        value: "purisima_report",
      },
      {
        label: "Generar Línea de Tiempo de Viáticos (PDF)",
        value: "travel_expenses_timeline_report",
      },
      {
        label: "Generar Reporte de Embargos Judiciales (PDF)",
        value: "judicial_seizures_report",
      },
      {
        label: "Generar Reporte de Embargos Alimenticios (PDF)",
        value: "child_support_garnishments_report",
      },
    );

    return options;
  }, [
    hasCollaboratorsWithoutBankAccount,
    detailsFetchInFlight,
    payrollDetailsQuery.data,
  ]);

  useEffect(() => {
    if (
      selectedAction &&
      !payrollActionOptions.some((o) => o.value === selectedAction)
    ) {
      setSelectedAction(null);
    }
  }, [selectedAction, payrollActionOptions]);

  useEffect(() => {
    const hasActiveSelection =
      selectedPayrollType !== null && selectedBranch !== null;
    if (
      hasActiveSelection &&
      payrollStatusQuery.isError &&
      !statusFetchInFlight
    ) {
      setIsStatusErrorModalOpen(true);
    }
  }, [
    selectedPayrollType,
    selectedBranch,
    payrollStatusQuery.isError,
    statusFetchInFlight,
  ]);

  useEffect(() => {
    if (!payrollStatusQuery.isError) {
      setIsStatusErrorModalOpen(false);
    }
  }, [payrollStatusQuery.isError]);

  const initializePayrollMutation = useInitializePayroll();
  const closePayrollMutation = useClosePayroll();

  const handleOpenInitializePayrollConfirmModal = useCallback(() => {
    if (initializePayrollMutation.isPending) {
      return;
    }

    setInitializeModalPayrollType(selectedPayrollType);
    setInitializeModalBranch(selectedBranch);
    setIsInitializeConfirmModalOpen(true);
  }, [
    selectedPayrollType,
    selectedBranch,
    initializePayrollMutation.isPending,
  ]);

  const handleCloseInitializePayrollConfirmModal = useCallback(() => {
    if (initializePayrollMutation.isPending) return;
    setIsInitializeConfirmModalOpen(false);
  }, [initializePayrollMutation.isPending]);

  const handleInitializePayroll = useCallback(() => {
    if (!initializeModalPayrollType || !initializeModalBranch) return;

    initializePayrollMutation.mutate(
      {
        companie_id: companyId,
        module_code: moduleCode,
        type: initializeModalPayrollType,
        branch_id: initializeModalBranch,
      } as InitializePayrollParams,
      {
        onSuccess: () => {
          setSelectedPayrollType(initializeModalPayrollType);
          setSelectedBranch(initializeModalBranch);
          setIsInitializeConfirmModalOpen(false);
          handleRequestSuccess(
            "La nómina se inicializó correctamente.",
            "Nómina inicializada",
          );
        },
        onError: (error) => {
          const apiError = error as ApiErrorResponse;
          handleRequestError(
            apiError?.error?.description ||
            "No se pudo inicializar la nómina. Inténtelo nuevamente.",
          );
        },
      },
    );
  }, [
    companyId,
    moduleCode,
    initializeModalPayrollType,
    initializeModalBranch,
    initializePayrollMutation,
    handleRequestError,
    handleRequestSuccess,
  ]);

  const handleConfirmFormalizacion = useCallback(async () => {
    const payrollId = selectedOrdinaryPayroll?.payroll_id;
    if (
      !payrollId ||
      !selectedBranch ||
      !selectedPayrollType ||
      selectedPayrollType === "None"
    ) {
      handleRequestError("No se encontró la nómina activa para formalizar.");
      throw new Error("Missing payroll close context");
    }

    try {
      await closePayrollMutation.mutateAsync({
        companie_id: companyId,
        module_code: moduleCode,
        payroll_id: payrollId,
        branch_id: selectedBranch,
        payroll_type: selectedPayrollType,
      });
      handleRequestSuccess(
        "La nómina se formalizó correctamente.",
        "Nómina formalizada",
      );
    } catch (error) {
      const apiError = error as ApiErrorResponse;
      handleRequestError(
        apiError?.error?.description ||
        "No se pudo formalizar la nómina. Inténtelo nuevamente.",
      );
      throw error;
    }
  }, [
    selectedOrdinaryPayroll?.payroll_id,
    selectedBranch,
    selectedPayrollType,
    companyId,
    moduleCode,
    closePayrollMutation,
    handleRequestError,
    handleRequestSuccess,
  ]);

  const handleConfirmTypeSelection = useCallback(() => {
    if (tempSelectedType && tempSelectedBranch) {
      const isSameSelection =
        tempSelectedType === selectedPayrollType &&
        tempSelectedBranch === selectedBranch;

      setSelectedPayrollType(tempSelectedType);
      setSelectedBranch(tempSelectedBranch);
      setIsPayrollSelectionModalOpen(false);
      setPageNumber(1);

      if (selectionStorageKey) {
        const selectionToStore: StoredPayrollSelection = {
          type: tempSelectedType,
          branch_id: tempSelectedBranch,
        };
        localStorage.setItem(
          selectionStorageKey,
          JSON.stringify(selectionToStore),
        );
      }

      if (isSameSelection) {
        void payrollStatusQuery.refetch();
      }
    }
  }, [
    tempSelectedType,
    tempSelectedBranch,
    selectedPayrollType,
    selectedBranch,
    selectionStorageKey,
    payrollStatusQuery,
  ]);

  const handlePageChange = useCallback((page: number) => {
    setPageNumber(page);
  }, []);

  const reportFilters = useMemo(
    () =>
      buildPayrollReportFilters({
        payrollId: payrollDetailsQuery.data?.payroll_id,
        payrollType: selectedPayrollType,
        branchId: selectedBranch,
        areaId: workAreaFilter,
        jobPositionId: jobPositionFilter,
        identificationNumber: identificationFilter,
        fullName: fullNameFilter,
      }),
    [
      payrollDetailsQuery.data?.payroll_id,
      selectedPayrollType,
      selectedBranch,
      workAreaFilter,
      jobPositionFilter,
      identificationFilter,
      fullNameFilter,
    ],
  );

  const { runAction, isGenerating: isGeneratingReport } =
    usePayrollReportActions({
      companyId,
      moduleCode,
      companyName,
      filters: reportFilters,
      typePayroll: selectedPayrollType,
      branchName: displayedBranchName ?? undefined,
      startDate: payrollDetailsQuery.data?.start_date,
      endDate: payrollDetailsQuery.data?.end_date,
      visibleKeys,
      signatures,
      hasPayrollData,
      timelineStartDate,
      timelineEndDate,
      onError: handlePdfGenerationError,
    });

  const handleOpenGenerateModal = useCallback(() => {
    setSelectedAction(null);
    setGeneratePdfChecked(false);
    setGenerateExcelChecked(false);
    setTimelineStartDate(
      payrollDetailsQuery.data?.start_date?.slice(0, 10) ?? "",
    );
    setTimelineEndDate(payrollDetailsQuery.data?.end_date?.slice(0, 10) ?? "");
    setIsGenerateModalOpen(true);
  }, [
    payrollDetailsQuery.data?.start_date,
    payrollDetailsQuery.data?.end_date,
  ]);

  const handleCloseGenerateModal = useCallback(() => {
    if (isGeneratingReport) return;
    setIsGenerateModalOpen(false);
  }, [isGeneratingReport]);

  const handleConfirmGenerate = useCallback(async () => {
    if (!selectedAction) return;
    if (!generatePdfChecked && !generateExcelChecked) return;
    try {
      if (generatePdfChecked) {
        await runAction(selectedAction, "pdf");
      }
      if (generateExcelChecked && actionSupportsExcel(selectedAction)) {
        await runAction(selectedAction, "excel");
      }
    } finally {
      setIsGenerateModalOpen(false);
    }
  }, [
    selectedAction,
    generatePdfChecked,
    generateExcelChecked,
    runAction,
  ]);

  const handleApplyFilters = useCallback(
    (
      data: PayrollCollaboratorFilterFields
    ) => {
      const normalizedIdentification = (data.identification_number ?? "")
        .trim()
        .replace(/-/g, "");
      setIdentificationFilter(normalizedIdentification);
      setFullNameFilter(data.full_name?.trim() ?? "");
      setWorkAreaFilter(data.work_area?.trim() ? data.work_area : null);
      setJobPositionFilter(data.job_position?.trim() ? data.job_position : null);
      setPageNumber(1);
    },
    [],
  );

  const handleClearFilters = useCallback(() => {
    setIdentificationFilter("");
    setFullNameFilter("");
    setWorkAreaFilter(null);
    setJobPositionFilter(null);
    setPageNumber(1);
  }, []);

  const handleRegisterIncome = useCallback(() => {
    setIsIncomeModalOpen(true);
  }, []);

  const handleRegisterDeduction = useCallback(() => {
    setIsDeductionModalOpen(true);
  }, []);

  const handleDownloadCollaboratorsTemplate = useCallback(async () => {
    if (!selectedPayrollType || !selectedBranch || !companyId || !moduleCode)
      return;
    if (!hasPayrollData) {
      handlePdfGenerationError(
        "No hay colaboradores en la nómina para generar la plantilla.",
      );
      return;
    }

    try {
      setIsDownloadingCollaboratorsTemplate(true);
      const payrollServices = new PayrollServices(httpHandler);

      const detailsData = payrollDetailsQuery.data;
      const totalRecords = detailsData?.payroll_details?.total_items ?? 0;

      const payload = {
        companie_id: companyId,
        module_code: moduleCode,
        type: selectedPayrollType,
        branch_id: selectedBranch,
        identification_number: identificationFilter || undefined,
        work_area_id: workAreaFilter || undefined,
        job_position_id: jobPositionFilter || undefined,
        page_number: 1,
        page_size: totalRecords > 0 ? totalRecords : maxPageSize,
      } as PayrollRequest;

      const response = await payrollServices.getPayroll(payload);
      const allItems = response.payroll_details?.items ?? [];

      const rows = allItems
        .filter((item) => item.collaborator?.identification_number?.trim())
        .map((item) => ({
          identificacion: item.collaborator!.identification_number.trim(),
          nombre: item.collaborator!.full_name?.trim() ?? "",
          valor: 0,
        }));

      if (rows.length === 0) {
        handlePdfGenerationError(
          "No hay colaboradores disponibles para generar la plantilla.",
        );
        return;
      }

      await exportCollaboratorsExcelTemplate({
        rows,
        branchName: displayedBranchName,
      });
    } catch {
      handlePdfGenerationError(
        "Ocurrió un error al generar la plantilla Excel, intente nuevamente mas tarde.",
      );
    } finally {
      setIsDownloadingCollaboratorsTemplate(false);
    }
  }, [
    selectedPayrollType,
    selectedBranch,
    companyId,
    moduleCode,
    hasPayrollData,
    payrollDetailsQuery.data,
    displayedBranchName,
    identificationFilter,
    fullNameFilter,
    workAreaFilter,
    jobPositionFilter,
    handlePdfGenerationError,
  ]);

  const renderContent = () => {
    if (existPayrollInProgress === false) {
      return (
        <div className="flex flex-col items-center justify-center p-12 text-center bg-white dark:bg-[#272b34] rounded-xl border border-slate-200 dark:border-neutral-700 shadow-sm mt-4">
          <div className="flex items-center justify-center w-16 h-16 rounded-full bg-slate-100 dark:bg-neutral-800 mb-4">
            <FileX
              size={32}
              className="text-slate-400 dark:text-slate-500"
              strokeWidth={1.5}
            />
          </div>
          <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">
            No hay nómina en curso
          </h3>
          <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-8">
            No se ha inicializado un proceso de nómina para el tipo seleccionado
            . Inicia uno ahora para comenzar a gestionarlo o cambia al tipo de
            nómina y sucursal que desea consultar.
          </p>

          <div className="flex w-full max-w-2xl flex-col gap-6 sm:flex-row sm:justify-center">
            <Button
              label="Inicializar nómina"
              onClick={handleOpenInitializePayrollConfirmModal}
              disabled={initializePayrollMutation.isPending}
              isLoading={initializePayrollMutation.isPending}
              className="w-full! sm:w-61.5! min-h-12! py-2! text-[14px]! font-normal! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700! flex! items-center! justify-center!"
            />
            <Button
              label="Cambiar tipo de nómina"
              onClick={handleOpenChangePayrollSelection}
              className="w-full! sm:w-61.5! min-h-12! py-2! px-4! text-[14px]! leading-snug! text-center! font-normal! rounded-md! text-white! bg-slate-500! dark:bg-slate-700! flex! items-center! justify-center! gap-2!"
            />
          </div>
        </div>
      );
    }

    if (existPayrollInProgress === true) {
      const detailsData = payrollDetailsQuery.data;
      const items = detailsData?.payroll_details?.items ?? [];
      const totalRecords = detailsData?.payroll_details?.total_items ?? 0;

      return (
        <>
          <PayrollFiltersBar
            onApply={handleApplyFilters}
            onClear={handleClearFilters}
          />
          <div className="flex flex-col">
            <PayrollTable
              rows={items}
              columns={payrollColumnDefs}
              currentPage={pageNumber}
              pageSize={maxPageSize}
              totalRecords={totalRecords}
              visibleKeys={visibleKeys}
              onVisibleKeysChange={setVisibleKeys}
              onPageChange={handlePageChange}
              onRowDoubleClick={handleOpenPayrollDetailModal}
              isPending={detailsFetchInFlight}
            />
          </div>
        </>
      );
    }

    if (!statusFetchInFlight) {
      return (
        <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-12 text-center shadow-sm dark:border-neutral-700 dark:bg-[#272b34]">
          <h3 className="mb-2 text-xl font-bold text-slate-800 dark:text-white">
            No se pudo verificar el estado de la nómina
          </h3>
          <p className="mx-auto mb-8 max-w-md text-slate-500 dark:text-slate-400">
            Intente con otra combinación de tipo de nómina y sucursal para
            continuar la consulta.
          </p>
          <Button
            label="Cambiar tipo de nómina"
            onClick={handleOpenChangePayrollSelection}
            className="w-full! sm:w-61.5! min-h-12! py-2! px-4! text-[14px]! leading-snug! text-center! font-normal! rounded-md! text-white! bg-slate-500! dark:bg-slate-700! flex! items-center! justify-center!"
          />
        </div>
      );
    }

    return null;
  };

  return (
    <LazyMotion features={loadFeatures} strict>
      <ModalDetailsPayroll
        isOpen={isPayrollDetailModalOpen}
        onClose={handleClosePayrollDetailModal}
        payrollItem={selectedPayrollRow}
        payrollId={payrollDetailsQuery.data?.payroll_id}
        payrollType={selectedPayrollType ?? "None"}
      />

      <PayrollGenerateReportsModal
        isOpen={isGenerateModalOpen}
        onClose={handleCloseGenerateModal}
        options={payrollActionOptions}
        appearance={theme === "dark" ? "dark" : "default"}
        selectedAction={selectedAction}
        onSelectedActionChange={setSelectedAction}
        generatePdfChecked={generatePdfChecked}
        generateExcelChecked={generateExcelChecked}
        onGeneratePdfChange={setGeneratePdfChecked}
        onGenerateExcelChange={setGenerateExcelChecked}
        onConfirm={handleConfirmGenerate}
        isConfirmLoading={isGeneratingReport}
        confirmDisabled={!existPayrollInProgress}
        timelineStartDate={timelineStartDate}
        timelineEndDate={timelineEndDate}
        onTimelineStartDateChange={setTimelineStartDate}
        onTimelineEndDateChange={setTimelineEndDate}
      />

      <Modal
        isOpen={
          selectionHydrated &&
          (isPayrollSelectionModalOpen ||
            selectedPayrollType === null ||
            selectedBranch === null)
        }
        onClose={handleSelectionModalClose}
        variant="default"
        size="sm"
        title="Seleccionar Nómina"
        description="Por favor, seleccione primero la sucursal y luego el tipo de nómina que desea consultar."
      >
        <div className="mt-4 flex flex-col gap-4">
          <Dropdown
            label="Sucursal"
            placeholder="Seleccione una sucursal"
            options={branchOptions}
            value={tempSelectedBranch || undefined}
            appearance={theme === "dark" ? "dark" : "default"}
            labelClassName="text-white!"
            onChange={(value) => {
              setTempSelectedBranch(String(value));
              setTempSelectedType(null);
            }}
          />
          <Dropdown
            label="Tipo de nómina"
            placeholder="Seleccione tipo de nómina"
            options={payrollTypeOptions}
            value={tempSelectedType || undefined}
            appearance={theme === "dark" ? "dark" : "default"}
            labelClassName="text-white!"
            className={
              !tempSelectedBranch ? DROPDOWN_DISABLED_TRIGGER_CLASS : undefined
            }
            onChange={(value) => setTempSelectedType(value as PayrollType)}
          />
        </div>
        <div className="mt-6 flex w-full flex-col gap-3 sm:flex-row sm:items-stretch">
          <Button
            type="button"
            size="giant"
            label="Consultar"
            onClick={handleConfirmTypeSelection}
            disabled={!tempSelectedType || !tempSelectedBranch}
            className="w-full! min-h-12! shrink-0 text-[15px]! leading-snug! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700! sm:flex-1 sm:min-w-0 enabled:opacity-100! disabled:pointer-events-none disabled:opacity-50 disabled:saturate-75"
          />
          <Button
            type="button"
            size="giant"
            label="Cancelar"
            onClick={handleSelectionModalClose}
            className="w-full! min-h-12! shrink-0 text-[15px]! leading-snug! rounded-md! text-white! bg-slate-500! dark:bg-slate-700! sm:flex-1 sm:min-w-0"
          />
        </div>
      </Modal>

      <Modal
        isOpen={isInitializeConfirmModalOpen}
        onClose={handleCloseInitializePayrollConfirmModal}
        variant="default"
        size="sm"
        title="Confirmar inicialización"
        description="Por favor, seleccione primero la sucursal y luego el tipo de nómina para inicializar."
      >
        <div className="mt-4 flex flex-col gap-4">
          <Dropdown
            label="Sucursal"
            placeholder="Seleccione una sucursal"
            options={branchOptions}
            value={initializeModalBranch || undefined}
            appearance={theme === "dark" ? "dark" : "default"}
            labelClassName="text-white!"
            onChange={(value) => {
              setInitializeModalBranch(String(value));
              setInitializeModalPayrollType(null);
            }}
          />
          <Dropdown
            label="Tipo de nómina"
            placeholder="Seleccione tipo de nómina"
            options={payrollTypeOptions}
            value={initializeModalPayrollType || undefined}
            appearance={theme === "dark" ? "dark" : "default"}
            labelClassName="text-white!"
            className={
              !initializeModalBranch
                ? DROPDOWN_DISABLED_TRIGGER_CLASS
                : undefined
            }
            onChange={(value) =>
              setInitializeModalPayrollType(value as PayrollType)
            }
          />
        </div>
        <div className="mt-6 flex w-full flex-col gap-3 sm:flex-row sm:items-stretch">
          <Button
            type="button"
            size="giant"
            label="Inicializar"
            onClick={handleInitializePayroll}
            isLoading={initializePayrollMutation.isPending}
            disabled={
              initializePayrollMutation.isPending ||
              !initializeModalPayrollType ||
              !initializeModalBranch
            }
            className="w-full! min-h-12! shrink-0 text-[15px]! leading-snug! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700! sm:flex-1 sm:min-w-0 enabled:opacity-100! disabled:pointer-events-none disabled:opacity-50 disabled:saturate-75"
          />
          <Button
            type="button"
            size="giant"
            label="Cancelar"
            onClick={handleCloseInitializePayrollConfirmModal}
            disabled={initializePayrollMutation.isPending}
            className="w-full! min-h-12! shrink-0 text-[15px]! leading-snug! rounded-md! text-white! bg-slate-500! dark:bg-slate-700! sm:flex-1 sm:min-w-0"
          />
        </div>
      </Modal>

      <Modal
        isOpen={isStatusErrorModalOpen}
        onClose={handleCloseStatusErrorModal}
        variant="error"
        size="md"
        title="No se pudo verificar el estado"
        description="No se pudo comprobar si ya existe una nómina en progreso para la selección realizada. Verifique su conexión o cambie el tipo de nómina y sucursal."
      >
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button
            type="button"
            size="giant"
            label="Cambiar nómina"
            onClick={handleOpenPayrollSelectionFromStatusError}
            className="w-full! text-[15px]! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700! sm:w-auto!"
          />
          <Button
            type="button"
            size="giant"
            label="Cerrar"
            onClick={handleCloseStatusErrorModal}
            className="w-full! text-[15px]! rounded-md! text-white! bg-slate-500! dark:bg-slate-700! sm:w-auto!"
          />
        </div>
      </Modal>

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
            {/* Vista para dispositivos pequeños (móvil/tablet) */}
            <div className="flex flex-col gap-6 lg:hidden">
              <PayrollPageHeader
                logoSrc={currentCompanyImageUrl}
                logoAlt="logo grupo alpac"
                branchName={displayedBranchName}
                onRequestChangePayrollSelection={
                  handleOpenChangePayrollSelection
                }
              />
              <PayrollCycleFormalization
                cicloInicial={payrollDetailsQuery.data?.start_date ?? "—"}
                cicloFinal={payrollDetailsQuery.data?.end_date ?? "—"}
                existPayrollInProgress={existPayrollInProgress}
                statusLoading={statusFetchInFlight}
                formalizeLoading={closePayrollMutation.isPending}
                onConfirmFormalizacion={handleConfirmFormalizacion}
              />
            </div>

            {/* Vista para dispositivos grandes (escritorio) */}
            <div className="hidden lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-6 lg:items-start">
              <div className="min-w-0 flex flex-col gap-4">
                <div className="flex flex-col justify-center">
                  <h3 className="p-0! m-0!">Gestión de nómina</h3>
                  <small className="text-gray-500 dark:text-gray-300">
                    Gestión de nómina y estadísticas
                  </small>
                </div>
                <PayrollCycleFormalization
                  cicloInicial={payrollDetailsQuery.data?.start_date ?? "—"}
                  cicloFinal={payrollDetailsQuery.data?.end_date ?? "—"}
                  existPayrollInProgress={existPayrollInProgress}
                  statusLoading={statusFetchInFlight}
                  formalizeLoading={closePayrollMutation.isPending}
                  onConfirmFormalizacion={handleConfirmFormalizacion}
                />
              </div>
              <div className="w-[18rem] flex flex-col items-end gap-3">
                {currentCompanyImageUrl && (
                  <img
                    className="h-12 sm:h-16 md:h-20 w-auto object-contain"
                    src={currentCompanyImageUrl}
                    alt="logo grupo alpac"
                  />
                )}

                <Button
                  type="button"
                  size="giant"
                  label="Cambiar tipo de nómina y sucursal"
                  onClick={handleOpenChangePayrollSelection}
                  className="hidden! lg:flex! w-full! lg:w-auto! min-h-12! px-4! text-center! text-[15px]! leading-snug! font-normal! rounded-md! text-white! bg-slate-500! dark:bg-slate-700!"
                />
              </div>
            </div>
            <div className="flex justify-between items-center pt-4 border-t border-t-slate-600 dark:border-t-neutral-600">
              <div className="flex flex-col justify-center">
                <h3 className="p-0! m-0!">Acciones Directas</h3>
                <small className="text-gray-500 dark:text-gray-300">
                  Aquí puedes cambiar el tipo de nómina y sucursal, generar
                  reportes desde el botón Generar (PDF y, para reporte de
                  nómina, Excel) y realizar otras acciones directas.
                </small>
              </div>
            </div>

            <div className="w-full dark:bg-[#272b34]! p-4 rounded-md border border-slate-600 dark:border-neutral-600">
              <div className="w-full flex flex-col gap-4 lg:flex-row lg:flex-wrap lg:items-end lg:justify-start">
                <div className="w-full lg:w-[20rem]">
                  <Button
                    type="button"
                    size="giant"
                    label="Generar reportes"
                    isLoading={isGeneratingReport}
                    disabled={
                      !existPayrollInProgress || isGeneratingReport
                    }
                    onClick={handleOpenGenerateModal}
                    className={`w-full! min-h-12! px-4! text-center! text-[15px]! leading-snug! font-normal! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700! ${isGeneratingReport
                      ? "disabled:opacity-100! disabled:bg-alpac-primary-500! disabled:dark:bg-alpac-primary-700!"
                      : ""
                      }`}
                  />
                </div>
                <Button
                  type="button"
                  size="giant"
                  label="Registrar Ingreso"
                  disabled={!existPayrollInProgress}
                  onClick={handleRegisterIncome}
                  className={`w-full! lg:w-auto! min-h-12! px-4! text-center! text-[15px]! leading-snug! font-normal! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700! ${isGeneratingReport
                    ? "disabled:opacity-100! disabled:bg-alpac-primary-500! disabled:dark:bg-alpac-primary-700!"
                    : ""
                    }`}
                />

                <Button
                  type="button"
                  size="giant"
                  label="Registrar Deducción"
                  disabled={!existPayrollInProgress}
                  onClick={handleRegisterDeduction}
                  className={`w-full! lg:w-auto! min-h-12! px-4! text-center! text-[15px]! leading-snug! font-normal! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700! ${isGeneratingReport
                    ? "disabled:opacity-100! disabled:bg-alpac-primary-500! disabled:dark:bg-alpac-primary-700!"
                    : ""
                    }`}
                />

                <Button
                  size="giant"
                  label="Registrar Solicitud"
                  disabled={!existPayrollInProgress}
                  onClick={handleOpenPermissionApplicationModal}
                  className={`w-full! lg:w-auto! min-h-12! px-4! text-center! text-[15px]! leading-snug! font-normal! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700! ${isGeneratingReport
                    ? "disabled:opacity-100! disabled:bg-alpac-primary-500! disabled:dark:bg-alpac-primary-700!"
                    : ""
                    }`}
                />

                <Button
                  type="button"
                  size="giant"
                  label="Descargar plantilla Excel"
                  disabled={
                    !existPayrollInProgress ||
                    isDownloadingCollaboratorsTemplate
                  }
                  isLoading={isDownloadingCollaboratorsTemplate}
                  onClick={handleDownloadCollaboratorsTemplate}
                  className={`w-full! lg:w-auto! min-h-12! px-4! text-center! text-[15px]! leading-snug! font-normal! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700! ${isDownloadingCollaboratorsTemplate
                    ? "disabled:opacity-100! disabled:bg-alpac-primary-500! disabled:dark:bg-alpac-primary-700!"
                    : ""
                    }`}
                />
              </div>
            </div>
          </>
        ) : (
          <PayrollPageHeader
            logoSrc={currentCompanyImageUrl}
            logoAlt="logo grupo alpac"
            branchName={null}
            onRequestChangePayrollSelection={undefined}
          />
        )}

        {selectedPayrollType !== null &&
          selectedBranch !== null &&
          renderContent()}

        <CreateIncomeModal
          isOpen={isIncomeModalOpen}
          payrollId={selectedOrdinaryPayroll?.payroll_id ?? ""}
          branchId={selectedBranch ?? ""}
          onClose={() => setIsIncomeModalOpen(false)}
          onRequestSuccess={(successMessage) => {
            handleRequestSuccess(successMessage, "Ingreso registrado");
            setIsIncomeModalOpen(false);
          }}
          onRequestError={(errorMessage) => {
            handleRequestError(errorMessage || "Error al registrar el ingreso");
          }}
        />

        <AddDeductionModal
          isOpen={isDeductionModalOpen}
          branchId={selectedBranch ?? ""}
          payrollId={selectedOrdinaryPayroll?.payroll_id ?? ""}
          onClose={() => setIsDeductionModalOpen(false)}
          onRequestSuccess={(successMessage) => {
            handleRequestSuccess(successMessage, "Deducción registrada");
            setIsDeductionModalOpen(false);
          }}
          onRequestError={(errorMessage) => {
            handleRequestError(
              errorMessage || "Error al registrar la deducción",
            );
          }}
        />

        <NewPermissionRequestModal
          isOpen={isPermissionApplicationModalOpen}
          payrollId={selectedOrdinaryPayroll?.payroll_id ?? ""}
          onClose={() => setIsPermissionApplicationModalOpen(false)}
          onRequestSuccess={(successMessage) => {
            handleRequestSuccess(
              successMessage,
              "Solicitud de permiso creada exitosamente",
            );
            setIsPermissionApplicationModalOpen(false);
          }}
          onRequestError={(errorMessage) => {
            handleRequestError(
              errorMessage || "Error al crear la solicitud de permiso",
            );
          }}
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
