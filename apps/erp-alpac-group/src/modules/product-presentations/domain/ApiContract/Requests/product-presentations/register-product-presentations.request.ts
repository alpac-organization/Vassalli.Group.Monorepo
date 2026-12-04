import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface ProductPresentationInput {
  name: string;
}

export interface RegisterProductPresentationsRequest extends BaseRequest {
  presentations: ProductPresentationInput[];
}
