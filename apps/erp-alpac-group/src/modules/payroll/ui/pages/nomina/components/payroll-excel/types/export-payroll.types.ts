import type { PayrollReportData } from "@app/modules/payroll/ui/pages/nomina/components/payroll-pdf/types/payroll-pdf-types";
import type { PayrollType } from "@app/modules/payroll/domain/ApiContract/Requests/payroll-requests/payroll-process.request";
export type ExportPayrollExcelParams = {
  report: PayrollReportData;
  visibleKeys: string[];
  companyName?: string | null;
  branchName?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  typePayroll?: PayrollType | null;
  logoUrl?: string | null;
};
