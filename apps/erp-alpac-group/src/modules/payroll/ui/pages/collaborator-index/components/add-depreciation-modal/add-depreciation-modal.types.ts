import type { CurrencyCode } from "@app/core/enums/currency.enum";

export type DepreciationFormValues = {
  depreciation_monthly_amount: number;
  depreciation_currency: CurrencyCode;
};

export type AddDepreciationModalProps = {
  isOpen: boolean;
  initialValues?: Partial<DepreciationFormValues>;
  onClose: () => void;
  onSubmit: (data: DepreciationFormValues) => void;
};

export type DepreciationFormFields = {
  amount: string;
  currency: CurrencyCode;
};
