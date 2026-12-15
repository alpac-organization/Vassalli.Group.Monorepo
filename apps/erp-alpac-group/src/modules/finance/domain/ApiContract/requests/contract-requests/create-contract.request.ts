import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";
import type { ContractCurrencyType } from "@app/modules/finance/domain/enums/contract-currency.enum";
import type { ContractPaymentFrequencyType } from "@app/modules/finance/domain/enums/contract-payment-frequency.enum";

/**
 * Archivo del contrato firmado.
 *
 * Sigue la convención de adjuntos del ERP: el archivo viaja en base64 dentro
 * del payload y el backend se encarga de almacenarlo.
 */
export interface ContractDocumentInput {
  file_name: string;
  content_type: string;
  size_bytes: number;
  file_base64: string;
}

export interface CreateContractRequest extends BaseRequest {
  contract_number: string;
  customer_id: string;
  customer_name: string;
  start_date: string;
  end_date: string;
  amount: number;
  currency: ContractCurrencyType;
  payment_frequency: ContractPaymentFrequencyType;
  notes?: string | null;
  is_terminated?: boolean;
  document: ContractDocumentInput;
}
