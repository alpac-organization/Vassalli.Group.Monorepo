import type { CurrencyCode } from "@app/core/enums/currency.enum";

export type RequestAdvanceModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onRequestSuccess?: (message: string) => void;
  onRequestError?: (message?: string) => void;
};

export type RequestAdvanceFormValues = {
  currency: CurrencyCode;
  amount: string;
  cutoff_date: string;
};
