import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";
import type {
  CustomerAttachmentInput,
  CustomerContactInput,
  CustomerType,
  IdentificationType,
  TaxRegime,
} from "@app/modules/customer/domain/ApiContract/Responses/customer-responses/get-customer.response";

export interface PatchCustomerRequest extends BaseRequest {
  customer_id: string;
  legal_name?: string | null;
  trade_name?: string | null;
  identification_number?: string | null;
  customer_type?: CustomerType | null;
  identification_type?: IdentificationType | null;
  tax_regime?: TaxRegime | null;
  clear_tax_regime?: boolean;
  agency_id?: string | null;
  clear_agency?: boolean;
  credit_days?: number | null;
  grace_days?: number | null;
  address?: string | null;
  contacts?: CustomerContactInput[];
  cost_center_ids?: string[];
  new_attachments?: CustomerAttachmentInput[];
  attachment_ids_to_delete?: string[];
}
