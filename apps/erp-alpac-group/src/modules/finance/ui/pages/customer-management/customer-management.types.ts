import type {
  CustomerDto,
  CustomerAttachmentDto,
  CustomerAttachmentInput,
  CustomerDetailDto,
} from "@app/modules/customer/domain/ApiContract/Responses/customer-responses/get-customer.response";

export type { CustomerDto, CustomerDetailDto, CustomerAttachmentDto, CustomerAttachmentInput };

export interface CustomerFormValues {
  legal_name: string;
  identification_number: string;
  identification_type: string;
  customer_type: string;
  agency_id: string;
  credit_days: number;
  grace_days: number;
  phone: string;
  address: string;
  contact_name: string;
  contact_email: string;
  attachments: CustomerAttachmentInput[];
  attachment_ids_to_delete: string[];
}

export type CustomerFiltersValues = {
  legal_name: string;
  identification_number: string;
  customer_type: string;
};
