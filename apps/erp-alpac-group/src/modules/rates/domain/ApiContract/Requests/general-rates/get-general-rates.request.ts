import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";
import type { RateType } from "@app/modules/rates/domain/enums/rate.enums";

export interface GetRatesRequest extends BaseRequest {
  customer_id?: string | null;
  services_category_id?: string;
  charge_item_id?: string;
  rate_type?: RateType;
  product_presentation_id?: string;
  search?: string;
}
