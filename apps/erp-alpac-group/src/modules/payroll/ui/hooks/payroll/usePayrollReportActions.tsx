import { useCallback, useState, type ReactElement } from "react";
import { pdf, type DocumentProps } from "@react-pdf/renderer";
import { httpHandler } from "@app/core/adapters";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import type { GenerateReportPayrollRequest } from "@app/modules/payroll/domain/ApiContract/Requests/payroll-requests/generate-report-payroll";
import type { PayrollType } from "@app/modules/payroll/domain/ApiContract/Requests/payroll-requests/payroll-process.request";
import type { GetPayrollReportsPayloadResponse } from "@app/modules/payroll/domain/ApiContract/Responses/payroll-responses/get-payroll-reports";
import { PayrollServices } from "@app/modules/payroll/infrastructure/services/payroll-services/PayrollServices";
import { AccumulatedPdfDocument } from "@app/modules/payroll/ui/pages/nomina/components/accumulated-pdf/accumulated-pdf-document";
import { exportAccumulatedHistoryExcel } from "@app/modules/payroll/ui/pages/nomina/components/accumulated-pdf/excel/export-accumulated-history-excel";
import { BacReportPdfDocument } from "@app/modules/payroll/ui/pages/nomina/components/bac-report-pdf/bac-report-pdf-document";
import { exportBacReportExcel } from "@app/modules/payroll/ui/pages/nomina/components/bac-report-pdf/excel/export-bac-report-excel";
import { CheckPdfDocument } from "@app/modules/payroll/ui/pages/nomina/components/check-pdf/check-pdf-document";
import {
  getReviewedSignatureImage,
  type getSignaturesForPayroll,
} from "@app/modules/payroll/ui/pages/nomina/components/check-pdf/utils/getSignatures";
import { getProcessedSignatureImage } from "@app/modules/payroll/ui/pages/nomina/components/check-pdf/utils/processSignatureImage";
import { exportConsolidatedAreaExcel } from "@app/modules/payroll/ui/pages/nomina/components/consolidated-area-report/excel/export-consolidated-area-excel";
import { ConsolidatedAreaPdfDocument } from "@app/modules/payroll/ui/pages/nomina/components/consolidated-area-report/pdf/consolidated-area-pdf-document";
import { DeductionSummaryPdfDocument } from "@app/modules/payroll/ui/pages/nomina/components/deduction-review-pdf/deduction-review.pdf";
import { exportDeductionSummaryExcel } from "@app/modules/payroll/ui/pages/nomina/components/deduction-review-pdf/excel/export-deduction-summary-excel";
import { EmployeeReceivablesPdfDocument } from "@app/modules/payroll/ui/pages/nomina/components/employee-receivables-pdf/employee-receivables-pdf-document";
import { exportEmployeeReceivablesExcel } from "@app/modules/payroll/ui/pages/nomina/components/employee-receivables-pdf/excel/export-employee-receivables-excel";
import { exportIncomeSummaryExcel } from "@app/modules/payroll/ui/pages/nomina/components/income-review-pdf/excel/export-income-summary-excel";
import { IncomeSummaryPdfDocument } from "@app/modules/payroll/ui/pages/nomina/components/income-review-pdf/income-summary-pdf-document";
import { exportInssReportExcel } from "@app/modules/payroll/ui/pages/nomina/components/inss-report-pdf/excel/export-inss-report-excel";
import { InssReportPdfDocument } from "@app/modules/payroll/ui/pages/nomina/components/inss-report-pdf/inss-report-pdf-document";
import { resolveInssReportPeriodDates } from "@app/modules/payroll/ui/pages/nomina/components/inss-report-pdf/utils/inss-report.utils";
import { exportIrReportExcel } from "@app/modules/payroll/ui/pages/nomina/components/ir-report-pdf/excel/export-ir-report-excel";
import { IrReportPdfDocument } from "@app/modules/payroll/ui/pages/nomina/components/ir-report-pdf/ir-report-pdf-document";
import { exportMonthlyRetentionReportExcel } from "@app/modules/payroll/ui/pages/nomina/components/monthly-retention-report/excel/export-monthly-retention-report-excel";
import { PaymentReceiptDocument } from "@app/modules/payroll/ui/pages/nomina/components/payment-receipts/payment-receipt";
import { exportPayrollExcel } from "@app/modules/payroll/ui/pages/nomina/components/payroll-excel/utils/export-payroll-excel";
import { PayrollPdfDocument } from "@app/modules/payroll/ui/pages/nomina/components/payroll-pdf/payroll-pdf-document";
import { parseAdditionalDeductions } from "@app/modules/payroll/ui/pages/nomina/components/payroll-table/utils/parse-additional-deductions";
import { exportSubsidiesReportExcel } from "@app/modules/payroll/ui/pages/nomina/components/subsidies-report-pdf/excel/export-subsidies-report-excel";
import { SubsidiesReportPdfDocument } from "@app/modules/payroll/ui/pages/nomina/components/subsidies-report-pdf/subsidies-report-pdf-document";
import { exportVacationPermissionsSummaryExcel } from "@app/modules/payroll/ui/pages/nomina/components/vacation-permissions-summary/excel/export-vacation-permissions-summary-excel";
import { VacationPermissionsSummaryPdfDocument } from "@app/modules/payroll/ui/pages/nomina/components/vacation-permissions-summary/vacation-permissions-summary-pdf-document";
import { VacationAccrualAreaPdfDocument } from "@app/modules/payroll/ui/pages/nomina/components/vacation-report/components/vacation-accrual-area-pdf";
import { VacationControlAreaPdfDocument } from "@app/modules/payroll/ui/pages/nomina/components/vacation-report/components/vacation-control-area-pdf";
import { VacationControlPdfDocument } from "@app/modules/payroll/ui/pages/nomina/components/vacation-report/components/vacation-control-pdf";
import { exportVacationAccrualAreaExcel } from "@app/modules/payroll/ui/pages/nomina/components/vacation-report/utils/export-vacation-accrual-area-excel";
import type { PayrollActionValue } from "@app/modules/payroll/ui/pages/nomina/types/payroll-actions.types";
import { downloadBackendPayrollPdf } from "@app/modules/payroll/ui/pages/nomina/utils/download-backend-payroll-pdf";
import {
  toAccumulatedHistoryRows,
  toBacRows,
  toConsolidatedAreaData,
  toEmployeeReceivableItems,
  toPayrollItems,
  toPayrollReportData,
  toVacationControlAreaData,
  toVacationControlPages,
  toVacationLeaveSummaryHeader,
  toVacationLeaveSummaryRows,
} from "@app/modules/payroll/ui/pages/nomina/utils/payroll-report-adapters";
import type { PayrollReportFilters } from "@app/modules/payroll/ui/pages/nomina/utils/payroll-report-filters";
import {
  DEDUCTION_KEYS,
  INCOME_KEYS,
} from "@app/modules/payroll/ui/pages/nomina/utils/payroll.utls";
import { useCompanyStore } from "@app/shared/stores/useCompanyStore";
import { formatDateToSpanishWords } from "@app/shared/utils/string.utils";

const payrollServices = new PayrollServices(httpHandler);

type BackendPdfAction = Parameters<
  typeof downloadBackendPayrollPdf
>[0]["action"];

type UsePayrollReportActionsProps = {
  companyId?: string | null;
  moduleCode?: string | null;
  companyName?: string;
  filters: PayrollReportFilters;
  typePayroll?: PayrollType | null;
  branchName?: string;
  startDate?: string;
  endDate?: string;
  visibleKeys: string[];
  signatures: ReturnType<typeof getSignaturesForPayroll>;
  hasPayrollData: boolean;
  timelineStartDate?: string;
  timelineEndDate?: string;
  onError: (message: string) => void;
};

type RunReportOptions<TReport> = {
  request: Pick<GenerateReportPayrollRequest, "report_type"> &
    Partial<GenerateReportPayrollRequest>;
  select: (
    response: GetPayrollReportsPayloadResponse,
  ) => TReport | null | undefined;
  isEmpty: (report: TReport) => boolean;
  emptyMessage: string;
  errorMessage: string;
  render: (report: TReport) => void | Promise<void>;
};

const getApiErrorMessage = (error: unknown): string | undefined =>
  (error as Partial<ApiErrorResponse> | undefined)?.error?.description;

const openPdf = async (document: ReactElement<DocumentProps>) => {
  const blob = await pdf(document).toBlob();
  window.open(URL.createObjectURL(blob), "_blank");
};

const processSignature = async (image?: string | null) =>
  image ? await getProcessedSignatureImage(image) : "";

export function usePayrollReportActions({
  companyId,
  moduleCode,
  companyName,
  filters,
  typePayroll,
  branchName,
  startDate,
  endDate,
  visibleKeys,
  signatures,
  hasPayrollData,
  timelineStartDate,
  timelineEndDate,
  onError,
}: UsePayrollReportActionsProps) {
  const [isGenerating, setIsGenerating] = useState(false);

  const runReport = useCallback(
    async <TReport,>({
      request,
      select,
      isEmpty,
      emptyMessage,
      errorMessage,
      render,
    }: RunReportOptions<TReport>): Promise<void> => {
      if (!companyId || !moduleCode || !filters.payroll_id) return;
      if (!hasPayrollData) {
        onError("No hay datos en la tabla de nómina para generar el reporte.");
        return;
      }

      setIsGenerating(true);
      try {
        const response = await payrollServices.generateReportsPayroll({
          ...filters,
          ...request,
          company_id: companyId,
          module_code: moduleCode,
        });
        const report = select(response);

        if (!report || isEmpty(report)) {
          onError(emptyMessage);
          return;
        }

        await render(report);
      } catch (error) {
        onError(getApiErrorMessage(error) ?? errorMessage);
      } finally {
        setIsGenerating(false);
      }
    },
    [companyId, moduleCode, filters, hasPayrollData, onError],
  );

  const downloadBackendPdf = useCallback(
    async (action: BackendPdfAction) => {
      if (!companyId || !moduleCode) return;

      setIsGenerating(true);
      try {
        await downloadBackendPayrollPdf({
          action,
          companyId,
          moduleCode,
          branchId: filters.branch_id,
          payrollId: filters.payroll_id,
          identificationNumber: filters.identification_number,
          areaId: filters.area_id,
          startDate: timelineStartDate,
          endDate: timelineEndDate,
        });
      } catch (error) {
        onError(
          getApiErrorMessage(error) ??
            "Ocurrió un error al descargar el reporte PDF desde el servidor.",
        );
      } finally {
        setIsGenerating(false);
      }
    },
    [companyId, moduleCode, filters, timelineStartDate, timelineEndDate, onError],
  );

  const runAction = useCallback(
    async (action: PayrollActionValue, format: "pdf" | "excel") => {
      const isPdf = format === "pdf";
      const branch = branchName ?? "";
      const logoUrl = () => useCompanyStore.getState().urlImage;

      switch (action) {
        case "report":
          return runReport({
            request: { report_type: "PayrollRows" },
            select: (response) => response.payroll_rows,
            isEmpty: (report) => report.total_rows === 0,
            emptyMessage:
              "No hay datos en la tabla de nómina para generar el reporte.",
            errorMessage: "Ocurrió un error al generar el reporte de nómina.",
            render: async (report) => {
              const data = toPayrollReportData(report);
              if (!isPdf) {
                await exportPayrollExcel({
                  report: data,
                  visibleKeys,
                  companyName,
                  branchName,
                  startDate: report.start_date,
                  endDate: report.end_date,
                  typePayroll: typePayroll ?? "Ordinary",
                  logoUrl: logoUrl(),
                });
                return;
              }
              const preparedSignatureImageSrc = await processSignature(
                signatures.solicitado.signatureImage,
              );
              const reviewedSignatureImageSrc = await processSignature(
                getReviewedSignatureImage(signatures),
              );
              await openPdf(
                <PayrollPdfDocument
                  typePayroll={typePayroll ?? "Ordinary"}
                  report={data}
                  branchName={branch}
                  companyName={companyName}
                  startDate={report.start_date}
                  endDate={report.end_date}
                  visibleKeys={visibleKeys}
                  preparedBy={{ name: signatures.solicitado.name }}
                  reviewedBy={{
                    name: signatures.revisado.name,
                    role: signatures.revisado.role,
                  }}
                  preparedSignatureImageSrc={preparedSignatureImageSrc}
                  reviewedSignatureImageSrc={reviewedSignatureImageSrc}
                />,
              );
            },
          });

        case "payment_receipts":
          return runReport({
            request: { report_type: "PayrollRows" },
            select: (response) => response.payroll_rows,
            isEmpty: (report) =>
              !report.areas.some((area) =>
                area.rows.some((row) => row.has_movements),
              ),
            emptyMessage:
              "No hay datos disponibles para generar los recibos de pago.",
            errorMessage: "Ocurrió un error al generar los recibos de pago.",
            render: (report) =>
              openPdf(
                <PaymentReceiptDocument
                  data={toPayrollItems(report)}
                  startDate={report.start_date}
                  endDate={report.end_date}
                  branchName={branch}
                />,
              ),
          });

        case "payment_requests":
          return runReport({
            request: {
              report_type: "PayrollRows",
              only_without_bank_account: true,
            },
            select: (response) => response.payroll_rows,
            isEmpty: (report) => report.total_rows === 0,
            emptyMessage:
              "No hay colaboradores sin cuenta bancaria para generar las solicitudes de pago.",
            errorMessage:
              "Ocurrió un error al generar las solicitudes de pago.",
            render: async (report) => {
              const signatureImageSrc = await processSignature(
                getReviewedSignatureImage(signatures),
              );
              await openPdf(
                <CheckPdfDocument
                  data={toPayrollItems(report)}
                  startDate={report.start_date}
                  endDate={report.end_date}
                  branchName={branch}
                  signatureImageSrc={signatureImageSrc}
                />,
              );
            },
          });

        case "bac_report":
          return runReport({
            request: {
              report_type: "PayrollRows",
              only_with_bank_account: true,
            },
            select: (response) => response.payroll_rows,
            isEmpty: (report) => report.total_rows === 0,
            emptyMessage:
              "No hay colaboradores con cuenta bancaria registrada para generar el reporte BAC.",
            errorMessage: "Ocurrió un error al generar el reporte BAC.",
            render: async (report) => {
              const data = toBacRows(report);
              if (!isPdf) {
                await exportBacReportExcel({ data, branchName: branch });
                return;
              }
              await openPdf(
                <BacReportPdfDocument
                  data={data}
                  total={report.totals.biweekly_salary}
                  startDate={report.start_date}
                  endDate={report.end_date}
                  branchName={branch}
                />,
              );
            },
          });

        case "income_report":
          return runReport({
            request: { report_type: "PayrollRows" },
            select: (response) => response.payroll_rows,
            isEmpty: (report) => {
              const { totals } = toPayrollReportData(report);
              return INCOME_KEYS.every(
                (key) => !totals[key as keyof typeof totals],
              );
            },
            emptyMessage:
              "No hay datos disponibles para generar el resumen de ingresos.",
            errorMessage: "Ocurrió un error al generar el resumen de ingresos.",
            render: async (report) => {
              const { areas, totals } = toPayrollReportData(report);
              const params = {
                areas,
                totals,
                branchName: branch,
                startDate: report.start_date,
                endDate: report.end_date,
                periodCode: report.start_date,
              };
              if (!isPdf) {
                await exportIncomeSummaryExcel({
                  ...params,
                  logoUrl: logoUrl(),
                });
                return;
              }
              await openPdf(<IncomeSummaryPdfDocument {...params} />);
            },
          });

        case "deduction_report":
          return runReport({
            request: { report_type: "PayrollRows" },
            select: (response) => response.payroll_rows,
            isEmpty: (report) => {
              const deductions = parseAdditionalDeductions(
                toPayrollReportData(report).totals.deductions_additional_data,
              );
              return DEDUCTION_KEYS.every(
                (key) => !deductions?.[key as keyof typeof deductions],
              );
            },
            emptyMessage:
              "No hay datos disponibles para generar el resumen de deducciones.",
            errorMessage:
              "Ocurrió un error al generar el resumen de deducciones.",
            render: async (report) => {
              const { areas, totals } = toPayrollReportData(report);
              const params = {
                areas,
                totals,
                branchName: branch,
                startDate: report.start_date,
                endDate: report.end_date,
                periodCode: report.start_date,
              };
              if (!isPdf) {
                await exportDeductionSummaryExcel({
                  ...params,
                  logoUrl: logoUrl(),
                });
                return;
              }
              await openPdf(<DeductionSummaryPdfDocument {...params} />);
            },
          });

        case "consolidated_area_report":
          return runReport({
            request: { report_type: "ConsolidatedByArea" },
            select: (response) => response.consolidated_by_area,
            isEmpty: (report) => report.rows.length === 0,
            emptyMessage:
              "No hay datos en la tabla de nómina para generar el reporte.",
            errorMessage:
              "Ocurrió un error al generar el reporte consolidado por área.",
            render: async (report) => {
              const data = toConsolidatedAreaData(report);
              if (!isPdf) {
                await exportConsolidatedAreaExcel({
                  report: data,
                  companyName,
                  branchName,
                  startDate: report.start_date,
                  endDate: report.end_date,
                  logoUrl: logoUrl(),
                });
                return;
              }
              const preparedSignatureImageSrc = await processSignature(
                signatures.solicitado.signatureImage,
              );
              await openPdf(
                <ConsolidatedAreaPdfDocument
                  report={data}
                  branchName={branch}
                  companyName={companyName}
                  startDate={report.start_date}
                  endDate={report.end_date}
                  preparedBy={{ name: signatures.solicitado.name }}
                  preparedSignatureImageSrc={preparedSignatureImageSrc}
                />,
              );
            },
          });

        case "monthly_retention_report":
          return runReport({
            request: { report_type: "MonthlyRetention" },
            select: (response) => response.monthly_retention,
            isEmpty: (report) => report.rows.length === 0,
            emptyMessage:
              "No hay datos para generar el informe de retenciones mensual.",
            errorMessage:
              "Ocurrió un error al generar el informe de retenciones mensual.",
            render: (report) =>
              exportMonthlyRetentionReportExcel({
                data: report.rows,
                branchName: branch,
              }),
          });

        case "accumulated_history":
          return runReport({
            request: { report_type: "AccumulatedHistory" },
            select: (response) => response.accumulated_history_report,
            isEmpty: (report) => report.rows.length === 0,
            emptyMessage:
              "No hay datos disponibles para generar el historial acumulado.",
            errorMessage:
              "Ocurrió un error al generar el reporte de historial acumulado.",
            render: async (report) => {
              const params = {
                data: toAccumulatedHistoryRows(
                  report,
                  filters.payroll_id ?? "",
                ),
                totals: report.totals,
                branchName: branch,
                startDate: formatDateToSpanishWords(report.start_date),
                endDate: report.end_date,
              };
              if (!isPdf) {
                await exportAccumulatedHistoryExcel({
                  ...params,
                  logoUrl: logoUrl(),
                });
                return;
              }
              const reviewedSignatureImageSrc = await processSignature(
                signatures.solicitado.signatureImage,
              );
              await openPdf(
                <AccumulatedPdfDocument
                  {...params}
                  reviewedBy={{
                    name: signatures.solicitado.name,
                    role: signatures.solicitado.role,
                  }}
                  reviewedSignatureImageSrc={reviewedSignatureImageSrc}
                />,
              );
            },
          });

        case "vacation_accrual_area_report":
          return runReport({
            request: { report_type: "VacationAccrualByArea" },
            select: (response) => response.vacation_accrual_by_area,
            isEmpty: (report) => report.areas.length === 0,
            emptyMessage:
              "No hay colaboradores disponibles para generar el acumulado de vacaciones aguinaldo.",
            errorMessage:
              "Ocurrió un error al generar el acumulado de vacaciones aguinaldo.",
            render: async (report) => {
              const params = {
                report,
                branchName: branch,
                startDate: report.start_date,
                endDate: report.end_date,
              };
              if (!isPdf) {
                await exportVacationAccrualAreaExcel({
                  ...params,
                  logoUrl: logoUrl(),
                });
                return;
              }
              await openPdf(<VacationAccrualAreaPdfDocument {...params} />);
            },
          });

        case "vacation_control_report":
          return runReport({
            request: { report_type: "VacationControl" },
            select: (response) => response.vacation_control,
            isEmpty: (report) => report.collaborators.length === 0,
            emptyMessage:
              "No hay colaboradores disponibles para generar el control de vacaciones.",
            errorMessage:
              "Ocurrió un error al generar el control de vacaciones.",
            render: (report) =>
              openPdf(
                <VacationControlPdfDocument
                  pages={toVacationControlPages(report)}
                  startDate={report.start_date}
                  endDate={report.end_date}
                />,
              ),
          });

        case "vacation_control_area_report":
          return runReport({
            request: { report_type: "VacationControlByArea" },
            select: (response) => response.vacation_control_by_area,
            isEmpty: (report) => report.areas.length === 0,
            emptyMessage:
              "No hay colaboradores disponibles para generar el control de vacaciones por área.",
            errorMessage:
              "Ocurrió un error al generar el control de vacaciones por área.",
            render: (report) =>
              openPdf(
                <VacationControlAreaPdfDocument
                  report={toVacationControlAreaData(report)}
                  branchName={branch}
                  startDate={report.start_date}
                  endDate={report.end_date}
                />,
              ),
          });

        case "vacation_permissions_summary_report":
          return runReport({
            request: { report_type: "VacationLeaveSummary" },
            select: (response) => response.vacation_leave_summary,
            isEmpty: (report) => report.rows.length === 0,
            emptyMessage:
              "No hay permisos de vacaciones aprobados para esta quincena.",
            errorMessage:
              "Ocurrió un error al generar el descargue de vacaciones.",
            render: async (report) => {
              const header = toVacationLeaveSummaryHeader(report);
              const rows = toVacationLeaveSummaryRows(report);
              if (!isPdf) {
                await exportVacationPermissionsSummaryExcel({
                  header,
                  rows,
                  branchName: branch,
                  startDate: report.start_date,
                  endDate: report.end_date,
                });
                return;
              }
              await openPdf(
                <VacationPermissionsSummaryPdfDocument
                  header={header}
                  rows={rows}
                  branchName={branch}
                />,
              );
            },
          });

        case "employee_receivables_report":
          return runReport({
            request: { report_type: "EmployeeReceivables" },
            select: (response) => response.employee_receivables,
            isEmpty: (report) => report.rows.length === 0,
            emptyMessage: "No hay préstamos con saldo por cobrar.",
            errorMessage:
              "Ocurrió un error al generar el reporte de saldos por cobrar a empleados.",
            render: async (report) => {
              const params = {
                data: toEmployeeReceivableItems(report),
                totals: report.totals,
                exchangeRate: report.exchange_rate,
                exchangeRateDate: report.exchange_rate_date,
                companyName: companyName ?? "",
              };
              if (!isPdf) {
                await exportEmployeeReceivablesExcel({
                  ...params,
                  branchName,
                  logoUrl: logoUrl(),
                });
                return;
              }
              const preparedSignatureImageSrc = await processSignature(
                signatures.solicitado.signatureImage,
              );
              await openPdf(
                <EmployeeReceivablesPdfDocument
                  {...params}
                  preparedBy={{
                    name: signatures.solicitado.name,
                    role: signatures.solicitado.role,
                  }}
                  preparedSignatureImageSrc={preparedSignatureImageSrc}
                  logoUrl={logoUrl()}
                />,
              );
            },
          });

        case "quincenal_inss_report":
        case "monthly_inss_report": {
          const isFortnightly = action === "quincenal_inss_report";
          return runReport({
            request: {
              report_type: isFortnightly ? "InssFortnightly" : "InssMonthly",
            },
            select: (response) => response.inss_information,
            isEmpty: (rows) => rows.length === 0,
            emptyMessage: "No hay datos para generar el reporte INSS.",
            errorMessage: "Ocurrió un error al generar el reporte INSS.",
            render: async (data) => {
              const { start, end } = resolveInssReportPeriodDates(
                startDate,
                endDate,
                isFortnightly,
              );
              const params = {
                data,
                branchName: branch,
                startDate: start,
                endDate: end,
                isFortnightly,
              };
              if (!isPdf) {
                await exportInssReportExcel({ ...params, logoUrl: logoUrl() });
                return;
              }
              await openPdf(<InssReportPdfDocument {...params} />);
            },
          });
        }

        case "quincenal_ir_report":
        case "monthly_ir_report":
          return runReport({
            request: { report_type: "IrAndSalaryEarned" },
            select: (response) => response.ir_and_salary_earned,
            isEmpty: (rows) => rows.length === 0,
            emptyMessage: "No hay datos para generar el reporte IR.",
            errorMessage: "Ocurrió un error al generar el reporte IR.",
            render: async (data) => {
              const params = {
                data,
                branchName: branch,
                startDate,
                endDate,
                isFortnightly: action === "quincenal_ir_report",
              };
              if (!isPdf) {
                await exportIrReportExcel({ ...params, logoUrl: logoUrl() });
                return;
              }
              await openPdf(<IrReportPdfDocument {...params} />);
            },
          });

        case "subsidies_report":
          return runReport({
            request: { report_type: "Subsidies" },
            select: (response) =>
              response.subsidies_totals
                ? {
                    rows: response.subsidies_history ?? [],
                    totals: response.subsidies_totals,
                  }
                : null,
            isEmpty: (report) => report.rows.length === 0,
            emptyMessage:
              "No hay subsidios registrados para generar el reporte en este período.",
            errorMessage: "Ocurrió un error al generar el reporte de Subsidios.",
            render: async ({ rows, totals }) => {
              const params = {
                data: rows,
                totals,
                branchName: branch,
                startDate,
                endDate,
              };
              if (!isPdf) {
                await exportSubsidiesReportExcel({
                  ...params,
                  logoUrl: logoUrl(),
                });
                return;
              }
              await openPdf(<SubsidiesReportPdfDocument {...params} />);
            },
          });

        case "indemnification_report":
        case "purisima_report":
        case "travel_expenses_timeline_report":
        case "judicial_seizures_report":
        case "child_support_garnishments_report":
          return downloadBackendPdf(action);

        default:
          return;
      }
    },
    [
      runReport,
      downloadBackendPdf,
      filters,
      typePayroll,
      companyName,
      branchName,
      startDate,
      endDate,
      visibleKeys,
      signatures,
    ],
  );

  return { runAction, isGenerating };
}
