import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface PaySettlementRequest extends BaseRequest {
  settlement_id: string;
  paid_at?: string;
  payroll_id?: string | null;
}
