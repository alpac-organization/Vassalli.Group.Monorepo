import type { DepreciationPaymentResponse } from "@app/modules/payroll/domain/ApiContract/Responses/depreciation-responses/depreciation-payment.response";

export interface DepreciationCollaboratorHistoryResponse {
   collaborator_id: string;
   full_name: string;
   identification_number: string;
   collaborator_code: string;
   total_gross_amount: number;
   total_deduction_amount: number;
   total_net_amount: number;
   payments: DepreciationPaymentResponse[];
}
