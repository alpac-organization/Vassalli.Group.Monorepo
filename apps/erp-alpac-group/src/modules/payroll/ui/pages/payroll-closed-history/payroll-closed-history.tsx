import { useState, useMemo, useCallback } from "react";
import {
  useParams,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import {
  Breadcrumb,
  Button,
  useTheme,
  AnimatedAlertWrapper,
  Alert,
} from "@alpac/design-system";
import { m, LazyMotion } from "framer-motion";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { usePayrollClosedDetails } from "@app/modules/payroll/ui/hooks/payroll/usePayroll";
import { Loader } from "@app/shared/components/loaders/loader";
import { PayrollTable } from "@app/modules/payroll/ui/pages/nomina/components/payroll-table/payroll-table";
import {
  getPayrollColumns,
} from "@app/modules/payroll/ui/pages/nomina/components/payroll-table/utils/payroll-columns";
import { ModalDetailsPayroll } from "@app/modules/payroll/ui/pages/nomina/components/collaborator-details-payroll/modal-details-payroll";
import PayrollFiltersBar from "@app/modules/payroll/ui/pages/nomina/components/payroll-filters/payroll-filtersbar";
import PayrollGenerateReportsModal from "@app/modules/payroll/ui/pages/nomina/components/payroll-generate-reports-modal/payroll-generate-reports-modal";
import type { PayrollItemResponse } from "@app/modules/payroll/domain/ApiContract/Responses/payroll-responses/get-payroll";
import { formatDateToSpanishWords } from "@app/shared/utils/string.utils";
import { getSignaturesForPayroll } from "@app/modules/payroll/ui/pages/nomina/components/check-pdf/utils/getSignatures";
import type { PayrollType } from "@app/modules/payroll/domain/ApiContract/Requests/payroll-requests/payroll-process.request";
import { usePayrollReportFlow } from "@app/modules/payroll/ui/hooks/payroll/usePayrollReportFlow";
import { getPayrollReportOptions } from "@app/modules/payroll/ui/pages/nomina/constants/payroll-report-catalog";
import { buildPayrollReportFilters } from "@app/modules/payroll/ui/pages/nomina/utils/payroll-report-filters";
import { usePayrollColumnVisibility } from "@app/modules/payroll/ui/hooks/payroll/usePayrollColumnVisibility";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import type { PayrollCollaboratorFilterFields } from "@app/modules/payroll/ui/pages/nomina/components/payroll-filters/payroll-filtersbar.types";

const loadFeatures = () =>
  import("framer-motion").then((res) => res.domAnimation);

export function PayrollClosedHistoryPage() {
  const { payroll_id, alias_company } = useParams<{
    payroll_id: string;
    alias_company: string;
  }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { theme } = useTheme();

  const [searchParams] = useSearchParams();
  const branch_id =
    (location.state?.branch_id as string | undefined) ??
    searchParams.get("branch_id") ??
    undefined;
  const type_payroll =
    (location.state?.type as PayrollType | undefined) ??
    (searchParams.get("type") as PayrollType | null) ??
    undefined;

  const { companyId, moduleCode, companyName } = useUserStore();
  const maxPageSize = 10;

  const [pageNumber, setPageNumber] = useState(1);
  const [selectedPayrollRow, setSelectedPayrollRow] =
    useState<PayrollItemResponse | null>(null);
  const [isPayrollDetailModalOpen, setIsPayrollDetailModalOpen] =
    useState(false);

  const [identificationFilter, setIdentificationFilter] = useState("");
  const [fullNameFilter, setFullNameFilter] = useState("");
  const [workAreaFilter, setWorkAreaFilter] = useState<string | null>(null);
  const [jobPositionFilter, setJobPositionFilter] = useState<string | null>(
    null,
  );

  const {
    data: detailsData,
    isFetching: detailsFetchInFlight,
    isError: isDetailsError,
  } = usePayrollClosedDetails(
      {
        companie_id: companyId,
        module_code: moduleCode,
        payroll_id: payroll_id!,
        branch_id: branch_id ?? "",
        identification_number: identificationFilter || undefined,
        full_name: fullNameFilter || undefined,
        area_id: workAreaFilter || undefined,
        job_position_id: jobPositionFilter || undefined,
        page_number: pageNumber,
        page_size: maxPageSize,
      },
      Boolean(payroll_id && branch_id),
    );

  const items = detailsData?.payroll_details?.items ?? [];
  const totalRecords = detailsData?.payroll_details?.total_items ?? 0;
  const hasPayrollData = totalRecords > 0;
  const branchName = detailsData?.branch_name ?? "";

  const signatures = useMemo(
    () => getSignaturesForPayroll(companyName, branchName),
    [companyName, branchName],
  );

  const { alertState, handleCloseAlert, handleRequestError } = useAlertState();

  const handlePdfGenerationError = useCallback(
    (message: string) => {
      handleRequestError(message);
    },
    [handleRequestError],
  );

  const payrollColumnDefs = useMemo(
    () => getPayrollColumns(companyName),
    [companyName],
  );

  const [visibleKeys, setVisibleKeys] =
    usePayrollColumnVisibility(payrollColumnDefs);

  const payrollActionOptions = useMemo(
    () => getPayrollReportOptions("closed", detailsData?.start_date, detailsData?.end_date),
    [detailsData?.start_date, detailsData?.end_date],
  );

  const handlePageChange = useCallback((page: number) => {
    setPageNumber(page);
  }, []);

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

  const handleApplyFilters = useCallback(
    (data: PayrollCollaboratorFilterFields) => {
      const normalizedIdentification = (data.identification_number ?? "")
        .trim()
        .replace(/-/g, "");
      setIdentificationFilter(normalizedIdentification);
      setFullNameFilter(data.full_name?.trim() ?? "");
      setWorkAreaFilter(data.work_area?.trim() ? data.work_area : null);
      setJobPositionFilter(
        data.job_position?.trim() ? data.job_position : null,
      );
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

  const reportFilters = useMemo(
    () =>
      buildPayrollReportFilters({
        payrollId: payroll_id,
        payrollType: type_payroll,
        branchId: branch_id,
        areaId: workAreaFilter,
        jobPositionId: jobPositionFilter,
        identificationNumber: identificationFilter,
        fullName: fullNameFilter,
      }),
    [
      payroll_id,
      type_payroll,
      branch_id,
      workAreaFilter,
      jobPositionFilter,
      identificationFilter,
      fullNameFilter,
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
    typePayroll: type_payroll,
    branchName: branchName,
    startDate: detailsData?.start_date,
    endDate: detailsData?.end_date,
    visibleKeys,
    signatures,
    hasPayrollData,
    options: payrollActionOptions,
    onError: handlePdfGenerationError,
  });

  if (!branch_id || !type_payroll) {
    return (
      <div className="p-12 text-center text-red-500">
        Información incompleta para mostrar la nómina. Regresa al historial.
      </div>
    );
  }

  return (
    <LazyMotion features={loadFeatures} strict>
      <ModalDetailsPayroll
        isOpen={isPayrollDetailModalOpen}
        onClose={handleClosePayrollDetailModal}
        payrollItem={selectedPayrollRow}
        payrollId={payroll_id}
        payrollType={type_payroll}
      />

      <PayrollGenerateReportsModal
        {...reportModalProps}
        appearance={theme === "dark" ? "dark" : "default"}
        confirmDisabled={!hasPayrollData}
      />

      <m.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col gap-4"
      >
        {detailsFetchInFlight && (
          <Loader title="Cargando detalles de la nómina..." />
        )}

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
              {
                label: "Detalles",
                url: `/${alias_company}/dashboard/payroll/historial-periodos-nomina/${payroll_id}`,
                onClick: () => {},
              },
            ]}
          />
        </div>

        <div className="flex flex-col">
          <h3 className="p-0! m-0!">Detalle de Nómina Cerrada</h3>
          <small className="text-gray-500 dark:text-gray-300">
            Visualizando la nómina del{" "}
            {formatDateToSpanishWords(detailsData?.start_date)} al{" "}
            {formatDateToSpanishWords(detailsData?.end_date)}
          </small>
        </div>

        <div className="flex justify-between items-center pt-4 border-t border-t-slate-600 dark:border-t-neutral-600">
          <div className="flex flex-col justify-center">
            <h3 className="p-0! m-0!">Acciones Directas</h3>
            <small className="text-gray-500 dark:text-gray-300">
              Aquí puedes generar reportes desde el botón Generar (PDF y, para
              reportes compatibles, Excel).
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
                disabled={!hasPayrollData || isGeneratingReport}
                onClick={handleOpenGenerateModal}
                className={`w-full! min-h-[48px]! px-4! text-center! text-[15px]! leading-snug! font-normal! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700! ${
                  isGeneratingReport
                    ? "disabled:opacity-100! disabled:bg-alpac-primary-500! disabled:dark:bg-alpac-primary-700!"
                    : ""
                }`}
              />
            </div>
          </div>
        </div>
        <PayrollFiltersBar
          onApply={handleApplyFilters}
          onClear={handleClearFilters}
        />

        {isDetailsError && (
          <div className="p-4 rounded-md border border-red-500/40 bg-red-500/10 text-red-600 dark:text-red-300 text-sm">
            No se pudo cargar el detalle de los colaboradores de esta nómina cerrada. Intenta recargar o verifica la conexión con el servidor.
          </div>
        )}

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
      </m.div>

      <AnimatedAlertWrapper open={!!alertState?.open}>
        <Alert
          type={alertState?.type ?? "error"}
          title={alertState?.title ?? ""}
          message={alertState?.message ?? ""}
          onClose={handleCloseAlert}
        />
      </AnimatedAlertWrapper>
    </LazyMotion>
  );
}
