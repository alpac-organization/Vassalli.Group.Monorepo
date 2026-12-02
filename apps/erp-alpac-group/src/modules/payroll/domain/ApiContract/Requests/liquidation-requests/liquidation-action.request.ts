import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface LiquidationActionRequest extends BaseRequest {
  liquidation_id: string;
}

export interface PayLiquidationRequest extends LiquidationActionRequest {
  payment_date?: string | null;
}

export interface CancelLiquidationRequest extends LiquidationActionRequest {
  cancellation_reason: string;
}
