import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface GetServicesCategoriesRequest extends BaseRequest {
  page_number?: number;
  page_size?: number;
  service_type?: string;
  search?: string;
}
