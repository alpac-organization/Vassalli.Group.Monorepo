import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface AdvanceActionRequest extends BaseRequest {
  advance_id: string;
}

export type GetAdvanceDetailsRequest = AdvanceActionRequest;
export type ApproveAdvanceRequest = AdvanceActionRequest;
