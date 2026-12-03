import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";
import type {
  CustomerAttachmentInput,
  CustomerType,
  IdentificationType,
} from "@app/modules/customer/domain/ApiContract/Responses/customer-responses/get-customer.response";

export interface PatchCustomerRequest extends BaseRequest {
  customer_id: string;
  legal_name?: string | null;
  identification_number?: string | null;
  customer_type?: CustomerType | null;
  identification_type?: IdentificationType | null;
  agency_id?: string | null;
  clear_agency?: boolean;
  credit_days?: number | null;
  grace_days?: number | null;
  phone?: string | null;
  address?: string | null;
  contact_name?: string | null;
  contact_email?: string | null;
  new_attachments?: CustomerAttachmentInput[];
  attachment_ids_to_delete?: string[];
}
