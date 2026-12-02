import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { warehouseHttpHandler } from "@app/core/adapters";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import { ServicesServices } from "@app/modules/services/infrastructure/services/services-services/services-services";
import type { GetServicesCategoriesRequest } from "@app/modules/services/domain/ApiContract/Requests/services-category-requests/get-services-categories.request";
import type { RegisterServicesCategoryRequest } from "@app/modules/services/domain/ApiContract/Requests/services-category-requests/register-services-category.request";
import type { DeleteServicesCategoryRequest } from "@app/modules/services/domain/ApiContract/Requests/services-category-requests/delete-services-category.request";
import type { GetChargeItemsRequest } from "@app/modules/services/domain/ApiContract/Requests/charge-item-requests/get-charge-items.request";
import type { RegisterChargeItemRequest } from "@app/modules/services/domain/ApiContract/Requests/charge-item-requests/register-charge-item.request";
import type { DeleteChargeItemRequest } from "@app/modules/services/domain/ApiContract/Requests/charge-item-requests/delete-charge-item.request";
import type { GetServicesCategoriesResponse, ServicesCategoryIdResult } from "@app/modules/services/domain/ApiContract/Responses/services-category-responses/get-services-categories.response";
import type { GetChargeItemsResponse, ChargeItemIdResult } from "@app/modules/services/domain/ApiContract/Responses/charge-item-responses/get-charge-items.response";

const servicesService = new ServicesServices(warehouseHttpHandler);

export const servicesKeys = {
  all: ["services-categories"] as const,
  list: (payload: GetServicesCategoriesRequest) => [...servicesKeys.all, "list", payload] as const,
  chargeItems: (payload: GetChargeItemsRequest) => ["charge-items", payload] as const,
};

export const useServices = () => {
  const queryClient = useQueryClient();

  const GetServicesCategories = (payload: GetServicesCategoriesRequest, options?: { enabled?: boolean }) =>
    useQuery<GetServicesCategoriesResponse, ApiErrorResponse>({
      queryKey: servicesKeys.list(payload),
      queryFn: () => servicesService.GetServicesCategories(payload),
      enabled: options?.enabled ?? (!!payload.company_id && !!payload.module_code),
      refetchOnWindowFocus: false,
      retry: 1,
    });

  const GetChargeItems = (payload: GetChargeItemsRequest, options?: { enabled?: boolean }) =>
    useQuery<GetChargeItemsResponse, ApiErrorResponse>({
      queryKey: servicesKeys.chargeItems(payload),
      queryFn: () => servicesService.GetChargeItems(payload),
      enabled: options?.enabled ?? (!!payload.company_id && !!payload.module_code && !!payload.services_category_id),
      refetchOnWindowFocus: false,
      retry: 1,
    });

  const RegisterServicesCategory = useMutation<ServicesCategoryIdResult, ApiErrorResponse, RegisterServicesCategoryRequest>({
    mutationFn: (payload) => servicesService.RegisterServicesCategory(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: servicesKeys.all }),
  });

  const DeleteServicesCategory = useMutation<void, ApiErrorResponse, DeleteServicesCategoryRequest>({
    mutationFn: (payload) => servicesService.DeleteServicesCategory(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: servicesKeys.all }),
  });

  const RegisterChargeItem = useMutation<ChargeItemIdResult, ApiErrorResponse, RegisterChargeItemRequest>({
    mutationFn: (payload) => servicesService.RegisterChargeItem(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["charge-items"] }),
  });

  const DeleteChargeItem = useMutation<void, ApiErrorResponse, DeleteChargeItemRequest>({
    mutationFn: (payload) => servicesService.DeleteChargeItem(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["charge-items"] }),
  });

  return {
    GetServicesCategories,
    RegisterServicesCategory,
    DeleteServicesCategory,
    GetChargeItems,
    RegisterChargeItem,
    DeleteChargeItem,
  };
};
