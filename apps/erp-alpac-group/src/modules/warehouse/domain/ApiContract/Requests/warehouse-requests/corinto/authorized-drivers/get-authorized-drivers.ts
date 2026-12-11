import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface GetAuthorizedDriversRequest extends BaseRequest {
  search?: string;
  client_name?: string;
  status?: string;
  page_number?: number;
  page_size?: number;
}
