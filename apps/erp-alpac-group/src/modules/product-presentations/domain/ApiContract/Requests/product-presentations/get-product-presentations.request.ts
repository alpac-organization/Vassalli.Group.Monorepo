import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface GetProductPresentationsRequest extends BaseRequest {
  search?: string;
}
