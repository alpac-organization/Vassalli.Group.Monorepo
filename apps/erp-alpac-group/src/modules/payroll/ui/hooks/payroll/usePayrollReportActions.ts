import { useCallback, useState } from "react";
import { httpHandler } from "@app/core/adapters";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import type { GenerateReportPayrollRequest } from "@app/modules/payroll/domain/ApiContract/Requests/payroll-requests/generate-report-payroll";
import type { GetPayrollReportsPayloadResponse } from "@app/modules/payroll/domain/ApiContract/Responses/payroll-responses/get-payroll-reports";
import { PayrollServices } from "@app/modules/payroll/infrastructure/services/payroll-services/PayrollServices";
import type { PayrollReportFilters } from "@app/modules/payroll/ui/pages/nomina/utils/payroll-report-filters";

const payrollServices = new PayrollServices(httpHandler);

type UsePayrollReportActionsProps = {
  companyId?: string | null;
  moduleCode?: string | null;
  filters: PayrollReportFilters;
  onError: (message: string) => void;
};

export type RunReportOptions<TReport> = {
  request: Omit<GenerateReportPayrollRequest, "company_id" | "module_code">;
  select: (response: GetPayrollReportsPayloadResponse) => TReport | null | undefined;
  isEmpty: (report: TReport) => boolean;
  emptyMessage: string;
  errorMessage: string;
  /** Genera el PDF o Excel. */
  render: (report: TReport) => void | Promise<void>;
};

const getApiErrorMessage = (error: unknown): string | undefined =>
  (error as Partial<ApiErrorResponse> | undefined)?.error?.description;

export function usePayrollReportActions({
  companyId,
  moduleCode,
  filters,
  onError,
}: UsePayrollReportActionsProps) {
  const [isGenerating, setIsGenerating] = useState(false);

  const runReport = useCallback(
    async <TReport>({
      request,
      select,
      isEmpty,
      emptyMessage,
      errorMessage,
      render,
    }: RunReportOptions<TReport>): Promise<void> => {
      if (!companyId || !moduleCode) return;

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
    [companyId, moduleCode, filters, onError],
  );

  return { runReport, isGenerating };
}
