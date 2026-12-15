import type { GenerateReportPayrollRequest } from "@app/modules/payroll/domain/ApiContract/Requests/payroll-requests/generate-report-payroll";
import type { PayrollType } from "@app/modules/payroll/domain/ApiContract/Requests/payroll-requests/payroll-process.request";
import type { GetPayrollReportsPayloadResponse } from "@app/modules/payroll/domain/ApiContract/Responses/payroll-responses/get-payroll-reports";
import type { getSignaturesForPayroll } from "@app/modules/payroll/ui/pages/nomina/components/check-pdf/utils/getSignatures";
import type { PayrollActionValue } from "@app/modules/payroll/ui/pages/nomina/types/payroll-actions.types";
import type { PayrollReportFilters } from "@app/modules/payroll/ui/pages/nomina/utils/payroll-report-filters";

export type PayrollReportFormat = "pdf" | "excel";

export type BackendPdfAction = Extract<
  PayrollActionValue,
  | "indemnification_report"
  | "purisima_report"
  | "travel_expenses_timeline_report"
  | "judicial_seizures_report"
  | "child_support_garnishments_report"
>;

export type ClientReportAction = Exclude<PayrollActionValue, BackendPdfAction>;

export type PayrollReportContext = {
  isPdf: boolean;
  branch: string;
  branchName?: string;
  companyName?: string;
  typePayroll?: PayrollType | null;
  startDate?: string;
  endDate?: string;
  visibleKeys: string[];
  signatures: ReturnType<typeof getSignaturesForPayroll>;
  filters: PayrollReportFilters;
  onError: (message: string) => void;
};

export type RunReportOptions<TReport> = {
  requiresPayroll?: boolean;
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

export type ReportRunner = <TReport>(
  options: RunReportOptions<TReport>,
) => Promise<void>;

export type ReportDefinition = (
  context: PayrollReportContext,
  run: ReportRunner,
) => Promise<void>;
