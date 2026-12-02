import type { GetServicesCategoriesRequest } from "@app/modules/services/domain/ApiContract/Requests/services-category-requests/get-services-categories.request";
import type { RegisterServicesCategoryRequest } from "@app/modules/services/domain/ApiContract/Requests/services-category-requests/register-services-category.request";
import type { DeleteServicesCategoryRequest } from "@app/modules/services/domain/ApiContract/Requests/services-category-requests/delete-services-category.request";
import type { GetChargeItemsRequest } from "@app/modules/services/domain/ApiContract/Requests/charge-item-requests/get-charge-items.request";
import type { RegisterChargeItemRequest } from "@app/modules/services/domain/ApiContract/Requests/charge-item-requests/register-charge-item.request";
import type { DeleteChargeItemRequest } from "@app/modules/services/domain/ApiContract/Requests/charge-item-requests/delete-charge-item.request";
import type { GetServicesCategoriesResponse, ServicesCategoryIdResult } from "@app/modules/services/domain/ApiContract/Responses/services-category-responses/get-services-categories.response";
import type { GetChargeItemsResponse, ChargeItemIdResult } from "@app/modules/services/domain/ApiContract/Responses/charge-item-responses/get-charge-items.response";

/**
 * @interface IServicesServices
 * @description Contrato para servicios y rubros expuestos por ERP.Core.Warehouse.Api.
 */
export interface IServicesServices {
  GetServicesCategories(payload: GetServicesCategoriesRequest): Promise<GetServicesCategoriesResponse>;
  RegisterServicesCategory(payload: RegisterServicesCategoryRequest): Promise<ServicesCategoryIdResult>;
  DeleteServicesCategory(payload: DeleteServicesCategoryRequest): Promise<void>;
  GetChargeItems(payload: GetChargeItemsRequest): Promise<GetChargeItemsResponse>;
  RegisterChargeItem(payload: RegisterChargeItemRequest): Promise<ChargeItemIdResult>;
  DeleteChargeItem(payload: DeleteChargeItemRequest): Promise<void>;
}
