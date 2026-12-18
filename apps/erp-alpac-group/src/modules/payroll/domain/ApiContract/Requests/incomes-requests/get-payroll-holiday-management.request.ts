import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface GetPayrollHolidayManagementRequest extends BaseRequest {
  branch_id: string;
  payroll_id: string;
  is_time_clock_exempt?: boolean;
  holiday_id?: string;
  replacement_date?: string;
  identification_number?: string;
}
