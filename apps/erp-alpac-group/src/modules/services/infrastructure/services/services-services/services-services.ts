import type { IHttpHandler } from "@app/core/ports";
import { cleanParams } from "@app/shared/utils/object.utils";
import type { IServicesServices } from "@app/modules/services/application/interfaces/IServicesServices";
import type { GetServicesCategoriesRequest } from "@app/modules/services/domain/ApiContract/Requests/services-category-requests/get-services-categories.request";
import type { RegisterServicesCategoryRequest } from "@app/modules/services/domain/ApiContract/Requests/services-category-requests/register-services-category.request";
import type { DeleteServicesCategoryRequest } from "@app/modules/services/domain/ApiContract/Requests/services-category-requests/delete-services-category.request";
import type { GetChargeItemsRequest } from "@app/modules/services/domain/ApiContract/Requests/charge-item-requests/get-charge-items.request";
import type { RegisterChargeItemRequest } from "@app/modules/services/domain/ApiContract/Requests/charge-item-requests/register-charge-item.request";
import type { DeleteChargeItemRequest } from "@app/modules/services/domain/ApiContract/Requests/charge-item-requests/delete-charge-item.request";
import type { GetServicesCategoriesResponse, ServicesCategoryIdResult } from "@app/modules/services/domain/ApiContract/Responses/services-category-responses/get-services-categories.response";
import type { GetChargeItemsResponse, ChargeItemIdResult } from "@app/modules/services/domain/ApiContract/Responses/charge-item-responses/get-charge-items.response";

export class ServicesServices implements IServicesServices {
  private readonly apiHandler: IHttpHandler;

  constructor(httpHandler: IHttpHandler) {
    this.apiHandler = httpHandler;
  }

  async GetServicesCategories(payload: GetServicesCategoriesRequest): Promise<GetServicesCategoriesResponse> {
    const { company_id, module_code, ...rest } = payload;
    const url = `/companies/${company_id}/modules/${module_code}/services-categories`;
    return await this.apiHandler.get<GetServicesCategoriesResponse>(url, { params: cleanParams(rest) });
  }

  async RegisterServicesCategory(payload: RegisterServicesCategoryRequest): Promise<ServicesCategoryIdResult> {
    const { company_id, module_code, ...rest } = payload;
    const url = `/companies/${company_id}/modules/${module_code}/services-categories`;
    return await this.apiHandler.post<ServicesCategoryIdResult>(url, cleanParams(rest));
  }

  async DeleteServicesCategory(payload: DeleteServicesCategoryRequest): Promise<void> {
    const { company_id, module_code, services_category_id } = payload;
    const url = `/companies/${company_id}/modules/${module_code}/services-categories/${services_category_id}`;
    await this.apiHandler.delete<void>(url);
  }

  async GetChargeItems(payload: GetChargeItemsRequest): Promise<GetChargeItemsResponse> {
    const { company_id, module_code, services_category_id, ...rest } = payload;
    const url = `/companies/${company_id}/modules/${module_code}/services-categories/${services_category_id}/charge-items`;
    return await this.apiHandler.get<GetChargeItemsResponse>(url, { params: cleanParams(rest) });
  }

  async RegisterChargeItem(payload: RegisterChargeItemRequest): Promise<ChargeItemIdResult> {
    const { company_id, module_code, services_category_id, ...rest } = payload;
    const url = `/companies/${company_id}/modules/${module_code}/services-categories/${services_category_id}/charge-items`;
    return await this.apiHandler.post<ChargeItemIdResult>(url, cleanParams(rest));
  }

  async DeleteChargeItem(payload: DeleteChargeItemRequest): Promise<void> {
    const { company_id, module_code, services_category_id, charge_item_id } = payload;
    const url = `/companies/${company_id}/modules/${module_code}/services-categories/${services_category_id}/charge-items/${charge_item_id}`;
    await this.apiHandler.delete<void>(url);
  }
}
