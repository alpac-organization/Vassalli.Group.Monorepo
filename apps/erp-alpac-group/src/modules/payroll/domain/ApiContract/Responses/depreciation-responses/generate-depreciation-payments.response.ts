import type { DepreciationPaymentResponse } from "@app/modules/payroll/domain/ApiContract/Responses/depreciation-responses/depreciation-payment.response";

export interface GenerateDepreciationPaymentsResponse {
   depreciation_period_id: string;
   created_count: number;
   updated_count: number;
   unchanged_count: number;
   cancelled_count: number;
   total_net_amount: number;
   payments: DepreciationPaymentResponse[];
}
