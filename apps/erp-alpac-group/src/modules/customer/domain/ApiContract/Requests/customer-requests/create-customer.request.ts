import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";
import type {
  CustomerAttachmentInput,
  CustomerContactInput,
  CustomerType,
  IdentificationType,
  TaxRegime,
} from "@app/modules/customer/domain/ApiContract/Responses/customer-responses/get-customer.response";

export interface RegisterCustomerRequest extends BaseRequest {
  legal_name: string;
  trade_name?: string | null;
  identification_number?: string | null;
  address?: string | null;
  customer_type: CustomerType;
  identification_type?: IdentificationType | null;
  tax_regime?: TaxRegime | null;
  agency_id?: string | null;
  credit_days: number;
  grace_days: number;
  contacts?: CustomerContactInput[];
  cost_center_ids?: string[];
  attachments?: CustomerAttachmentInput[];
}
