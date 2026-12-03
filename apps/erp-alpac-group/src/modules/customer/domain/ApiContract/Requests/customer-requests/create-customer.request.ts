import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";
import type {
  CustomerAttachmentInput,
  CustomerType,
  IdentificationType,
} from "@app/modules/customer/domain/ApiContract/Responses/customer-responses/get-customer.response";

export interface RegisterCustomerRequest extends BaseRequest {
  legal_name: string;
  identification_number?: string | null;
  phone?: string | null;
  address?: string | null;
  contact_name?: string | null;
  contact_email?: string | null;
  customer_type: CustomerType;
  identification_type?: IdentificationType | null;
  agency_id?: string | null;
  credit_days: number;
  grace_days: number;
  attachments?: CustomerAttachmentInput[];
}
