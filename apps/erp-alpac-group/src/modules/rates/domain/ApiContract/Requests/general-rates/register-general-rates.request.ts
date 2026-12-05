import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";
import type { BillingPeriod, RateType, ValorRateType } from "@app/modules/rates/domain/enums/rate.enums";

export interface RateItemInput {
  source_rate_id?: string | null;
  services_category_id: string;
  charge_item_id: string;
  product_presentation_id?: string | null;
  rate_type: RateType;
  valor_type: ValorRateType;
  billing_period?: BillingPeriod | null;
  valid_to?: string | null;
  usd_amount?: number | null;
  nio_amount?: number | null;
  percentage_value?: number | null;
}

export interface RegisterRatesRequest extends BaseRequest {
  customer_id?: string | null;
  rates: RateItemInput[];
}
