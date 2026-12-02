import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface RegisterServicesCategoryRequest extends BaseRequest {
  service_type: string;
  code: string;
  name: string;
  description?: string | null;
}
