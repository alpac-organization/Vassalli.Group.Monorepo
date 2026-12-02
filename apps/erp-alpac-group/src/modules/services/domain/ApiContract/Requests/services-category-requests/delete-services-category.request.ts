import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface DeleteServicesCategoryRequest extends BaseRequest {
  services_category_id: string;
}
