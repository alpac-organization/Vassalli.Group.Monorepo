export interface ContractFiltersValues {
  search: string;
  customer_id: string;
  status: string;
  start_date: string;
  end_date: string;
}

export interface ContractFormValues {
  contract_number: string;
  customer_id: string;
  start_date: string;
  end_date: string;
  amount: string;
  currency: string;
  payment_frequency: string;
  notes: string;
}

export type ContractFormMode = "create" | "edit" | "renew";

export type ContractConfirmAction = "delete" | "terminate" | "reactivate";
