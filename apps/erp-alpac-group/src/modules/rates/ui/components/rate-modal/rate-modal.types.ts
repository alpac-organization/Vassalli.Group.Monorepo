import type { BillingPeriod, RateType, ValorRateType } from "@app/modules/rates/domain/enums/rate.enums";

export type RateRowValue = {
  services_category_id: string;
  charge_item_id: string;
  source_rate_id: string;
  product_presentation_id: string;
  rate_type: RateType | "";
  valor_type: ValorRateType | "";
  billing_period: BillingPeriod | "";
  valid_to: string;
  usd_amount: string;
  nio_amount: string;
  percentage_value: string;
};

export type RateModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
  customerId?: string | null;
};
