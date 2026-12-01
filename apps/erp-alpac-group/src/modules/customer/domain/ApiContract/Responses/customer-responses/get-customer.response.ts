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

export interface CustomerDetailDto extends CustomerDto {
  identification_type: IdentificationType | null;
  consignee_name: string | null;
  credit_days: number;
  grace_days: number;
  phone: string | null;
  address: string | null;
}

export interface CustomerIdResult {
  customer_id: string;
}

export type GetCustomersResponse = PaginateBaseResponse<CustomerDto>;
