import { useCallback } from "react";
import { httpHandler } from "@app/core/adapters";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import type { GenerateReportPayrollRequest } from "@app/modules/payroll/domain/ApiContract/Requests/payroll-requests/generate-report-payroll";
import type { GetPayrollReportsPayloadResponse } from "@app/modules/payroll/domain/ApiContract/Responses/payroll-responses/get-payroll-reports";
import { PayrollServices } from "@app/modules/payroll/infrastructure/services/payroll-services/PayrollServices";
import { ChristmasBonusReportPdf } from "@app/modules/payroll/ui/pages/christmas-bonus-management/reports/christmas-bonus-report-pdf";
import { hasReportRows, type ChristmasBonusReportData } from "@app/modules/payroll/ui/pages/christmas-bonus-management/reports/christmas-bonus-report.utils";
import type { ChristmasBonusReportFormat } from "@app/modules/payroll/ui/pages/christmas-bonus-management/reports/christmas-bonus-reports.types";
import { exportChristmasBonusReportExcel } from "@app/modules/payroll/ui/pages/christmas-bonus-management/reports/export-christmas-bonus-report-excel";
import { openPdfDocument } from "@app/modules/payroll/ui/utils/reports/open-pdf";
import { useCompanyStore } from "@app/shared/stores/useCompanyStore";
import { useUserStore } from "@app/shared/stores/useUserStore";

const payrollServices = new PayrollServices(httpHandler);

export type ChristmasBonusReportRequest = Omit<
  GenerateReportPayrollRequest,
  "company_id" | "module_code"
>;

type RunChristmasBonusReportParams = {
  request: ChristmasBonusReportRequest;
  toReportData: (
    response: GetPayrollReportsPayloadResponse,
  ) => ChristmasBonusReportData | null;
  formats: readonly ChristmasBonusReportFormat[];
};

export function useChristmasBonusReportRunner(
  onError: (message: string) => void,
) {
  const { companyId, moduleCode } = useUserStore();

  return useCallback(
    async ({ request, toReportData, formats }: RunChristmasBonusReportParams) => {
      if (!companyId || !moduleCode || formats.length === 0) return;

      try {
        const response = await payrollServices.generateReportsPayroll({
          ...request,
          company_id: companyId,
          module_code: moduleCode,
        });
        const report = toReportData(response);

        if (!report || !hasReportRows(report)) {
          onError("No hay datos para generar el reporte.");
          return;
        }

        const logoUrl = useCompanyStore.getState().urlImage;

        if (formats.includes("pdf")) {
          await openPdfDocument(
            <ChristmasBonusReportPdf report={report} logoUrl={logoUrl} />,
          );
        }
        if (formats.includes("excel")) {
          await exportChristmasBonusReportExcel(report, logoUrl);
        }
      } catch (error) {
        onError(
          (error as Partial<ApiErrorResponse>)?.error?.description ??
            "Ocurrió un error al generar el reporte de aguinaldo.",
        );
      }
    },
    [companyId, moduleCode, onError],
  );
}
