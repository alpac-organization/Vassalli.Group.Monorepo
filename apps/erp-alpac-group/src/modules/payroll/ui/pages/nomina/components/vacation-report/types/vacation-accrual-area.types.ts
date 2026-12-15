import type { VacationAccrualByAreaReport } from "@app/modules/payroll/domain/ApiContract/Responses/payroll-responses/get-payroll-reports";

export type VacationAccrualAreaPdfProps = {
  report: VacationAccrualByAreaReport;
  branchName: string;
  startDate?: string;
  endDate?: string;
};

export type ExportVacationAccrualAreaExcelParams = {
  report: VacationAccrualByAreaReport;
  branchName: string;
  startDate?: string;
  endDate?: string;
  logoUrl?: string | null;
};
