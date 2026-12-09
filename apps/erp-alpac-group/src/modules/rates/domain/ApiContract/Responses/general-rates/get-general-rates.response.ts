import type { BillingPeriod, RateType, ValorRateType } from "@app/modules/rates/domain/enums/rate.enums";

export interface RateDto {
  rate_id: string;
  services_category_id: string;
  services_category_name: string;
  charge_item_id: string;
  charge_item_name: string;
  charge_item_code: string | null;
  product_presentation_id: string | null;
  product_presentation_name: string | null;
  rate_type: RateType;
  valor_type: ValorRateType;
  billing_period: BillingPeriod | null;
  valid_from: string;
  valid_to: string | null;
  usd_amount: number | null;
  nio_amount: number | null;
  percentage_value: number | null;
  created_at: string;
  created_by_user_id: string;
  created_by_user_name: string | null;
}

export type GetRatesResponse = RateDto[];
