import type { IHttpHandler } from "@app/core/ports";
import { cleanParams } from "@app/shared/utils/object.utils";
import type { IProductPresentationsServices } from "@app/modules/product-presentations/application/interfaces/IProductPresentationsServices";
import type { GetProductPresentationsRequest } from "@app/modules/product-presentations/domain/ApiContract/Requests/product-presentations/get-product-presentations.request";
import type { RegisterProductPresentationsRequest } from "@app/modules/product-presentations/domain/ApiContract/Requests/product-presentations/register-product-presentations.request";
import type { GetProductPresentationsResponse } from "@app/modules/product-presentations/domain/ApiContract/Responses/product-presentations/get-product-presentations.response";

export class ProductPresentationsServices implements IProductPresentationsServices {
  private readonly apiHandler: IHttpHandler;

  constructor(httpHandler: IHttpHandler) {
    this.apiHandler = httpHandler;
  }

  async GetProductPresentations(payload: GetProductPresentationsRequest): Promise<GetProductPresentationsResponse> {
    const { company_id, module_code, ...rest } = payload;
    const url = `/companies/${company_id}/modules/${module_code}/product-presentations`;
    return await this.apiHandler.get<GetProductPresentationsResponse>(url, { params: cleanParams(rest) });
  }

  async RegisterProductPresentations(payload: RegisterProductPresentationsRequest): Promise<void> {
    const { company_id, module_code, ...rest } = payload;
    const url = `/companies/${company_id}/modules/${module_code}/product-presentations`;
    await this.apiHandler.post<void>(url, rest);
  }
}
