import type { PaginateBaseResponse } from "@app/shared/interfaces/paginate-base/paginate-base-response";

export type CustomerType = string;
export type IdentificationType = string;

export interface CustomerDto {
  customer_id: string;
  cif_code: string | null;
  legal_name: string | null;
  identification_number: string | null;
  customer_type: CustomerType | null;
}

export interface CustomerAttachmentDto {
  attachment_id: string;
  file_name: string;
  file_url: string;
  file_type: string;
  content_type: string | null;
  size_bytes: number | null;
  uploaded_at: string;
  uploaded_by_user_name: string | null;
}

export interface CustomerAttachmentInput {
  file_name: string;
  file_type: "image" | "document";
  file_base64?: string | null;
}

export interface CustomerDetailDto extends CustomerDto {
  identification_type: IdentificationType | null;
  agency_id: string | null;
  agency_name: string | null;
  credit_days: number;
  grace_days: number;
  phone: string | null;
  address: string | null;
  contact_name: string | null;
  contact_email: string | null;
  attachments: CustomerAttachmentDto[];
}

export interface CustomerIdResult {
  customer_id: string;
}

export type GetCustomersResponse = PaginateBaseResponse<CustomerDto>;
