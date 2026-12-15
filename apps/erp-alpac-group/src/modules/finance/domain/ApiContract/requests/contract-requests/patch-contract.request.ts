import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";
import type { ContractCurrencyType } from "@app/modules/finance/domain/enums/contract-currency.enum";
import type { ContractPaymentFrequencyType } from "@app/modules/finance/domain/enums/contract-payment-frequency.enum";
import type { ContractDocumentInput } from "@app/modules/finance/domain/ApiContract/Requests/contract-requests/create-contract.request";

export interface PatchContractRequest extends BaseRequest {
  contract_id: string;
  contract_number?: string;
  customer_id?: string;
  customer_name?: string;
  start_date?: string;
  end_date?: string;
  amount?: number;
  currency?: ContractCurrencyType;
  payment_frequency?: ContractPaymentFrequencyType;
  notes?: string | null;
  is_terminated?: boolean;
  /** Si se envía, reemplaza el PDF actual. */
  document?: ContractDocumentInput | null;
}
