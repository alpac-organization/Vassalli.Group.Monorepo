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
  customer_name: string;
  warehouse_id: string;
  warehouse_name: string;
  product_to_store: string;
  product_presentation: string;
  tons_to_receive: string;
  start_date: string;
  end_date: string;
  amount: string;
  currency: string;
  payment_frequency: string;
  notes: string;
}

export type ContractFormMode = "create" | "edit" | "renew";

export type ContractConfirmAction =
  | "delete"
  | "terminate"
  | "reactivate"
  | "send_authorization";
