import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface GetConsigneesRequest extends BaseRequest {
  page_number?: number;
  page_size?: number;
}
