import type { DepreciationPeriodStatusEnum } from "@app/modules/payroll/domain/enums/depreciation-enums/depreciation.enum";
import type { DepreciationPaymentResponse } from "@app/modules/payroll/domain/ApiContract/Responses/depreciation-responses/depreciation-payment.response";

export interface DepreciationPreliminaryReportResponse {
   depreciation_period_id: string;
   branch_id: string;
   branch_name: string;
   year: number;
   month: number;
   period_status: DepreciationPeriodStatusEnum;
   total_collaborators: number;
   missing_calculations_count: number;
   outdated_calculations_count: number;
   total_monthly_assigned: number;
   total_gross_amount: number;
   total_deducted_days: number;
   total_deduction_amount: number;
   total_net_amount: number;
   page_number: number;
   page_size: number;
   total: number;
   items: DepreciationPaymentResponse[];
}
