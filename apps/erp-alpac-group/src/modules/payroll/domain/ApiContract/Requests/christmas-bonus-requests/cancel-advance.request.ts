import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface CancelAdvanceRequest extends BaseRequest {
  advance_id: string;
  cancellation_reason: string;
}
