import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface GetCustomersRequest extends BaseRequest {
  page_number?: number;
  page_size?: number;
  legal_name?: string;
  identification_number?: string;
  customer_type?: string;
}
