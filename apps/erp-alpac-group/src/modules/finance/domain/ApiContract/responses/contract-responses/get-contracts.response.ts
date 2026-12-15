import type { PaginateBaseResponse } from "@app/shared/interfaces/paginate-base/paginate-base-response";
import type { ContractCurrencyType } from "@app/modules/finance/domain/enums/contract-currency.enum";
import type { ContractPaymentFrequencyType } from "@app/modules/finance/domain/enums/contract-payment-frequency.enum";
import type { ContractAuthorizationStatusType } from "@app/modules/finance/domain/enums/contract-authorization-status.enum";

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
  warehouse_id?: string | null;
  warehouse_name?: string | null;
  product_to_store?: string | null;
  product_presentation?: string | null;
  tons_to_receive?: number | null;
  start_date: string;
  end_date: string;
  amount: number;
  currency: ContractCurrencyType;
  payment_frequency: ContractPaymentFrequencyType;
  notes: string | null;
  is_terminated: boolean;
  is_sublease?: boolean;
  authorization_status?: ContractAuthorizationStatusType;
  authorization_sent_at?: string | null;
  authorization_reviewed_at?: string | null;
  authorization_notes?: string | null;
  document: ContractDocumentDto | null;
  created_at: string;
  updated_at: string;
}

export type GetContractsResponse = PaginateBaseResponse<ContractDto>;
