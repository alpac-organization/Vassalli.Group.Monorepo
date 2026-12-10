import type { PaginateBaseResponse } from "@app/shared/interfaces/paginate-base/paginate-base-response";

export type CustomerType = string;
export type IdentificationType = string;
export type TaxRegime = string;

export interface CustomerDto {
  customer_id: string;
  cif_code: string | null;
  legal_name: string | null;
  trade_name: string | null;
  identification_number: string | null;
  customer_type: CustomerType | null;
  tax_regime: TaxRegime | null;
}

export interface CustomerContactPhoneDto {
  number: string;
  label: string | null;
}

export interface CustomerContactEmailDto {
  email: string;
  label: string | null;
}

export interface CustomerContactDto {
  contact_id: string;
  name: string;
  position: string | null;
  is_primary: boolean;
  phones: CustomerContactPhoneDto[];
  emails: CustomerContactEmailDto[];
}

export interface CustomerContactPhoneInput {
  number: string;
  label?: string | null;
}

export interface CustomerContactEmailInput {
  email: string;
  label?: string | null;
}

export interface CustomerContactInput {
  contact_id?: string | null;
  name: string;
  position?: string | null;
  is_primary: boolean;
  phones: CustomerContactPhoneInput[];
  emails: CustomerContactEmailInput[];
}

export interface CustomerCostCenterDto {
  cost_center_id: string;
  cost_center_code: string | null;
  cost_center_name: string | null;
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
  address: string | null;
  contacts: CustomerContactDto[];
  cost_centers: CustomerCostCenterDto[];
  attachments: CustomerAttachmentDto[];
}

export interface CustomerIdResult {
  customer_id: string;
}

export type GetCustomersResponse = PaginateBaseResponse<CustomerDto>;
