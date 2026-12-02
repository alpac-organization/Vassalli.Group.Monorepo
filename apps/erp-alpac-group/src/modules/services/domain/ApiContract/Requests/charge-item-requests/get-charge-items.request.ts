import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface GetChargeItemsRequest extends BaseRequest {
  services_category_id: string;
  page_number?: number;
  page_size?: number;
  search?: string;
}
