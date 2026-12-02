import type { DepreciationPaymentResponse } from "@app/modules/payroll/domain/ApiContract/Responses/depreciation-responses/depreciation-payment.response";
import type { DepreciationPeriodResponse } from "@app/modules/payroll/domain/ApiContract/Responses/depreciation-responses/depreciation-period.response";

export interface DepreciationBranchHistoryPeriod {
   period: DepreciationPeriodResponse;
   payments: DepreciationPaymentResponse[];
}

export interface DepreciationBranchHistoryResponse {
   branch_id: string;
   branch_name: string;
   total_gross_amount: number;
   total_deduction_amount: number;
   total_net_amount: number;
   periods: DepreciationBranchHistoryPeriod[];
}
