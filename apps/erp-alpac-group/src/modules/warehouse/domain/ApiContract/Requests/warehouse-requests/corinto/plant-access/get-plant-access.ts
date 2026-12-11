import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface GetPlantAccessRequest extends BaseRequest {
  only_inside?: boolean;
  date?: string;
  search?: string;
  page_number?: number;
  page_size?: number;
}
