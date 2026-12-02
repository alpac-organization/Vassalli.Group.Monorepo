import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface DeleteChargeItemRequest extends BaseRequest {
  services_category_id: string;
  charge_item_id: string;
}
