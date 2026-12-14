import type { GenerateReportPayrollRequest } from "@app/modules/payroll/domain/ApiContract/Requests/payroll-requests/generate-report-payroll";
import type { PayrollType } from "@app/modules/payroll/domain/ApiContract/Requests/payroll-requests/payroll-process.request";

export type PayrollReportFilters = Pick<
  GenerateReportPayrollRequest,
  | "payroll_id"
  | "payroll_type"
  | "branch_id"
  | "area_id"
  | "job_position_id"
  | "identification_number"
  | "full_name"
>;

type BuildPayrollReportFiltersParams = {
  payrollId?: string | null;
  payrollType?: PayrollType | null;
  branchId?: string | null;
  areaId?: string | null;
  jobPositionId?: string | null;
  identificationNumber?: string | null;
  fullName?: string | null;
};

const optional = (value?: string | null): string | undefined =>
  value?.trim() || undefined;

export function buildPayrollReportFilters({
  payrollId,
  payrollType,
  branchId,
  areaId,
  jobPositionId,
  identificationNumber,
  fullName,
}: BuildPayrollReportFiltersParams): PayrollReportFilters {
  return {
    payroll_id: optional(payrollId),
    payroll_type:
      payrollType && payrollType !== "None" ? payrollType : undefined,
    branch_id: optional(branchId),
    area_id: optional(areaId),
    job_position_id: optional(jobPositionId),
    identification_number: optional(identificationNumber),
    full_name: optional(fullName),
  };
}
