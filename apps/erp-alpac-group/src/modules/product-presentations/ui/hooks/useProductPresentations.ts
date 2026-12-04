import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { warehouseHttpHandler } from "@app/core/adapters";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import { ProductPresentationsServices } from "@app/modules/product-presentations/infrastructure/services/product-presentations-services/ProductPresentationsServices";
import type { GetProductPresentationsRequest } from "@app/modules/product-presentations/domain/ApiContract/Requests/product-presentations/get-product-presentations.request";
import type { RegisterProductPresentationsRequest } from "@app/modules/product-presentations/domain/ApiContract/Requests/product-presentations/register-product-presentations.request";
import type { GetProductPresentationsResponse } from "@app/modules/product-presentations/domain/ApiContract/Responses/product-presentations/get-product-presentations.response";

const productPresentationsService = new ProductPresentationsServices(warehouseHttpHandler);

export const productPresentationsKeys = {
  all: ["product-presentations"] as const,
  list: (payload: GetProductPresentationsRequest) => [...productPresentationsKeys.all, "list", payload] as const,
};

export const useProductPresentations = () => {
  const queryClient = useQueryClient();

  const RegisterProductPresentations = useMutation<void, ApiErrorResponse, RegisterProductPresentationsRequest>({
    mutationFn: (payload) => productPresentationsService.RegisterProductPresentations(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: productPresentationsKeys.all }),
  });

  const GetProductPresentations = (payload: GetProductPresentationsRequest, options?: { enabled?: boolean }) =>
    useQuery<GetProductPresentationsResponse, ApiErrorResponse>({
      queryKey: productPresentationsKeys.list(payload),
      queryFn: () => productPresentationsService.GetProductPresentations(payload),
      enabled: options?.enabled ?? (!!payload.company_id && !!payload.module_code),
      refetchOnWindowFocus: false,
      retry: 1,
    });

  return { GetProductPresentations, RegisterProductPresentations };
};
