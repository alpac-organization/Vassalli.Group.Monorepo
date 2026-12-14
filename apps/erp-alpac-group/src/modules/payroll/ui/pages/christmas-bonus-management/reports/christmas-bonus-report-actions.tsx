import { Button } from "@alpac/design-system";
import { pdf } from "@react-pdf/renderer";
import { useState, type ReactNode } from "react";
import { httpHandler } from "@app/core/adapters";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import type { GenerateReportPayrollRequest } from "@app/modules/payroll/domain/ApiContract/Requests/payroll-requests/generate-report-payroll";
import type { GetPayrollReportsPayloadResponse } from "@app/modules/payroll/domain/ApiContract/Responses/payroll-responses/get-payroll-reports";
import { PayrollServices } from "@app/modules/payroll/infrastructure/services/payroll-services/PayrollServices";
import { ChristmasBonusReportPdf } from "@app/modules/payroll/ui/pages/christmas-bonus-management/reports/christmas-bonus-report-pdf";
import type { ChristmasBonusReportData } from "@app/modules/payroll/ui/pages/christmas-bonus-management/reports/christmas-bonus-report.utils";
import { exportChristmasBonusReportExcel } from "@app/modules/payroll/ui/pages/christmas-bonus-management/reports/export-christmas-bonus-report-excel";
import { christmasBonusSecondaryButtonClassName } from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/christmas-bonus.variants";
import { useChristmasBonusScope } from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/use-christmas-bonus-scope";
import { useCompanyStore } from "@app/shared/stores/useCompanyStore";
import { useUserStore } from "@app/shared/stores/useUserStore";

const payrollServices = new PayrollServices(httpHandler);

type ChristmasBonusReportActionsProps = {
  label: string;
  request: Omit<GenerateReportPayrollRequest, "company_id" | "module_code">;
  toReportData: (
    response: GetPayrollReportsPayloadResponse,
  ) => ChristmasBonusReportData | null;
  onError: (message: string) => void;
  disabled?: boolean;
  children?: ReactNode;
};

export function ChristmasBonusReportActions({
  label,
  request,
  toReportData,
  onError,
  disabled = false,
  children,
}: ChristmasBonusReportActionsProps) {
  const { companyId, moduleCode } = useUserStore();
  const { canViewReports } = useChristmasBonusScope();
  const [isGenerating, setIsGenerating] = useState(false);

  if (!canViewReports) return null;

  const generate = async (format: "pdf" | "excel") => {
    if (!companyId || !moduleCode) return;

    setIsGenerating(true);
    try {
      const response = await payrollServices.generateReportsPayroll({
        ...request,
        company_id: companyId,
        module_code: moduleCode,
      });
      const report = toReportData(response);

      if (!report || report.rows.length === 0) {
        onError("No hay datos para generar el reporte.");
        return;
      }

      const logoUrl = useCompanyStore.getState().urlImage;
      if (format === "excel") {
        await exportChristmasBonusReportExcel(report, logoUrl);
        return;
      }

      const blob = await pdf(
        <ChristmasBonusReportPdf report={report} logoUrl={logoUrl} />,
      ).toBlob();
      window.open(URL.createObjectURL(blob), "_blank");
    } catch (error) {
      onError(
        (error as Partial<ApiErrorResponse>)?.error?.description ??
          "Ocurrió un error al generar el reporte de aguinaldo.",
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-200 p-3 dark:border-neutral-700 lg:flex-row lg:items-end lg:justify-between">
      <span className="text-sm text-slate-700 dark:text-slate-300">
        {label}
      </span>
      <div className="grid grid-cols-1 gap-3 sm:flex sm:flex-wrap sm:items-end sm:justify-end">
        {children}
        {(["pdf", "excel"] as const).map((format) => (
          <Button
            key={format}
            type="button"
            size="giant"
            label={format === "pdf" ? "Generar PDF" : "Generar Excel"}
            className={`${christmasBonusSecondaryButtonClassName} sm:w-auto!`}
            disabled={disabled || isGenerating}
            isLoading={isGenerating}
            onClick={() => void generate(format)}
          />
        ))}
      </div>
    </div>
  );
}
