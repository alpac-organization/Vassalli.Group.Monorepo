import type { PaginateBaseResponse } from "@app/shared/interfaces/paginate-base/paginate-base-response";

export interface ChargeItemDto {
  charge_item_id: string;
  services_category_code: string;
  services_category_name: string;
  charge_item_code: string;
  charge_item_name: string;
  description: string | null;
}

export interface ChargeItemIdResult {
  charge_item_id: string;
}

export type GetChargeItemsResponse = PaginateBaseResponse<ChargeItemDto>;
