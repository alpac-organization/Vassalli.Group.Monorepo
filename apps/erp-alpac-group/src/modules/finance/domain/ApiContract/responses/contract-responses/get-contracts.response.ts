import type { PaginateBaseResponse } from "@app/shared/interfaces/paginate-base/paginate-base-response";
import type { ContractCurrencyType } from "@app/modules/finance/domain/enums/contract-currency.enum";
import type { ContractPaymentFrequencyType } from "@app/modules/finance/domain/enums/contract-payment-frequency.enum";

export interface ContractDocumentDto {
  file_name: string;
  content_type: string;
  size_bytes: number;
  uploaded_at: string;
  /** URL del archivo cuando la almacena el backend. En modo local es null. */
  file_url?: string | null;
}

export interface ContractDto {
  contract_id: string;
  contract_number: string;
  customer_id: string;
  customer_name: string;
  start_date: string;
  end_date: string;
  amount: number;
  currency: ContractCurrencyType;
  payment_frequency: ContractPaymentFrequencyType;
  notes: string | null;
  is_terminated: boolean;
  document: ContractDocumentDto | null;
  created_at: string;
  updated_at: string;
}

export type GetContractsResponse = PaginateBaseResponse<ContractDto>;
