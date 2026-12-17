import type { CreateIncomeHolidayRequest } from "@app/modules/payroll/domain/ApiContract/Requests/incomes-requests/create-income.request";
import type { PayrollHolidayDateResponse } from "@app/modules/payroll/domain/ApiContract/Responses/incomes-responses/get-payroll-holiday-management.response";

export interface ManualContingencyCollaborator {
  identification_number: string;
  full_name: string;
  work_position: string;
  observation: string;
}

export interface HolidaySelectionContext {
  holiday: PayrollHolidayDateResponse;
  isCompensated: boolean;
  replacementDate: string | null;
}

export interface HolidayProps {
  payrollId: string;
  branchId: string;
  onPayloadChange: (
    rows: CreateIncomeHolidayRequest[],
    isValid: boolean,
  ) => void;
}
