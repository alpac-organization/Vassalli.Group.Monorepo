import type { GetProductPresentationsRequest } from "@app/modules/product-presentations/domain/ApiContract/Requests/product-presentations/get-product-presentations.request";
import type { RegisterProductPresentationsRequest } from "@app/modules/product-presentations/domain/ApiContract/Requests/product-presentations/register-product-presentations.request";
import type { GetProductPresentationsResponse } from "@app/modules/product-presentations/domain/ApiContract/Responses/product-presentations/get-product-presentations.response";

export interface IProductPresentationsServices {
  GetProductPresentations(payload: GetProductPresentationsRequest): Promise<GetProductPresentationsResponse>;
  RegisterProductPresentations(payload: RegisterProductPresentationsRequest): Promise<void>;
}
