import type { PagedResponseDeduction } from "@app/modules/payroll/domain/ApiContract/Responses/deduction-responses/get-deductions.response";

export interface DeductionPaymentDetailsDto {
  payroll_id: string | null;
  start_date: string | null;
  end_date: string | null;
}

export interface DeductionPaymentsDto {
  payment_id: string;
  payment_date: string;
  currency: string | number;
  amount_paid: number;
  amount_paid_in_dollars: number;
  balance_after_payment: number | null;
  balance_after_payment_in_dollars: number | null;
  installment_number: number | null;
  status: string | number;
  origin: string | number;
  liquidation_id: string | null;
  deduction_details: DeductionPaymentDetailsDto;
}

export type GetDeductionPaymentsResponse =
  PagedResponseDeduction<DeductionPaymentsDto>;
