import { useCallback, useState } from "react";
import { httpHandler } from "@app/core/adapters";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import type { PayrollType } from "@app/modules/payroll/domain/ApiContract/Requests/payroll-requests/payroll-process.request";
import { PayrollServices } from "@app/modules/payroll/infrastructure/services/payroll-services/PayrollServices";
import type { getSignaturesForPayroll } from "@app/modules/payroll/ui/pages/nomina/components/check-pdf/utils/getSignatures";
import type { PayrollActionValue } from "@app/modules/payroll/ui/pages/nomina/types/payroll-actions.types";
import { downloadBackendPayrollPdf } from "@app/modules/payroll/ui/pages/nomina/utils/download-backend-payroll-pdf";
import type { PayrollReportFilters } from "@app/modules/payroll/ui/pages/nomina/utils/payroll-report-filters";
import {
  isBackendPdfAction,
  PAYROLL_REPORT_DEFINITIONS,
} from "@app/modules/payroll/ui/hooks/payroll/reports/payroll-report-registry";
import type {
  BackendPdfAction,
  PayrollReportContext,
  PayrollReportFormat,
  ReportRunner,
  RunReportOptions,
} from "@app/modules/payroll/ui/hooks/payroll/reports/payroll-report.types";

const payrollServices = new PayrollServices(httpHandler);

export type UsePayrollReportActionsProps = {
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

const getApiErrorMessage = (error: unknown): string | undefined =>
  (error as Partial<ApiErrorResponse> | undefined)?.error?.description;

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
      requiresPayroll = true,
      request,
      select,
      isEmpty,
      emptyMessage,
      errorMessage,
      render,
    }: RunReportOptions<TReport>): Promise<void> => {
      if (!companyId || !moduleCode) return;
      if (requiresPayroll) {
        if (!filters.payroll_id) return;
        if (!hasPayrollData) {
          onError("No hay datos en la tabla de nómina para generar el reporte.");
          return;
        }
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
    async (action: PayrollActionValue, format: PayrollReportFormat) => {
      if (isBackendPdfAction(action)) return downloadBackendPdf(action);

      const context: PayrollReportContext = {
        isPdf: format === "pdf",
        branch: branchName ?? "",
        branchName,
        companyName,
        typePayroll,
        startDate,
        endDate,
        visibleKeys,
        signatures,
        filters,
        onError,
      };

      return PAYROLL_REPORT_DEFINITIONS[action](
        context,
        runReport as ReportRunner,
      );
    },
    [
      runReport,
      downloadBackendPdf,
      filters,
      onError,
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
