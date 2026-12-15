import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";
import type { ContractCurrencyType } from "@app/modules/finance/domain/enums/contract-currency.enum";
import type { ContractPaymentFrequencyType } from "@app/modules/finance/domain/enums/contract-payment-frequency.enum";
import type { ContractAuthorizationStatusType } from "@app/modules/finance/domain/enums/contract-authorization-status.enum";
import type { ContractDocumentInput } from "@app/modules/finance/domain/ApiContract/requests/contract-requests/create-contract.request";

export interface PatchContractRequest extends BaseRequest {
  contract_id: string;
  contract_number?: string;
  customer_id?: string;
  customer_name?: string;
  warehouse_id?: string | null;
  warehouse_name?: string | null;
  product_to_store?: string | null;
  product_presentation?: string | null;
  tons_to_receive?: number | null;
  start_date?: string;
  end_date?: string;
  amount?: number;
  currency?: ContractCurrencyType;
  payment_frequency?: ContractPaymentFrequencyType;
  notes?: string | null;
  is_terminated?: boolean;
  is_sublease?: boolean;
  authorization_status?: ContractAuthorizationStatusType;
  authorization_sent_at?: string | null;
  authorization_reviewed_at?: string | null;
  authorization_notes?: string | null;
  /** Si se envía, reemplaza el PDF actual. */
  document?: ContractDocumentInput | null;
}
