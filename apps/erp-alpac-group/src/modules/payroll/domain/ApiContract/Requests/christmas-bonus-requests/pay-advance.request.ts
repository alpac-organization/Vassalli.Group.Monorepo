import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface PayAdvanceRequest extends BaseRequest {
  advance_id: string;
  paid_at?: string;
  payroll_id?: string | null;
}
