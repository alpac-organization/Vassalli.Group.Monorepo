import type { CurrencyCode } from "@app/core/enums/currency.enum";

export interface Allowance {
   type_income_id: string;
   income_amount: number;
   currency?: CurrencyCode;
}

export interface Allowances {
   allowances: Allowance[];
}

export interface AddAllowanceFormProps {
   initialValues?: Allowance[];
   submitLabel?: string;
   allowEmpty?: boolean;
   isSubmitting?: boolean;
   onSubmit: (data: Allowances) => void;
   onCancel: () => void;
}

export interface AllowanceTypeOption {
   id: string;
   code: string;
   label: string;
}