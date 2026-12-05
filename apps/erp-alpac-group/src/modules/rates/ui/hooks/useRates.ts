import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { warehouseHttpHandler } from "@app/core/adapters";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import { RatesServices } from "@app/modules/rates/infrastructure/services/rates-services/RatesServices";
import type { RegisterRatesRequest } from "@app/modules/rates/domain/ApiContract/Requests/general-rates/register-general-rates.request";
import type { GetRatesRequest } from "@app/modules/rates/domain/ApiContract/Requests/general-rates/get-general-rates.request";
import type { GetRatesResponse } from "@app/modules/rates/domain/ApiContract/Responses/general-rates/get-general-rates.response";

const ratesService = new RatesServices(warehouseHttpHandler);

export const ratesKeys = {
  all: ["rates"] as const,
  list: (payload: GetRatesRequest) => [...ratesKeys.all, "list", payload] as const,
};

export const useRates = () => {
  const queryClient = useQueryClient();

  const RegisterRates = useMutation<void, ApiErrorResponse, RegisterRatesRequest>({
    mutationFn: (payload) => ratesService.RegisterRates(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ratesKeys.all }),
  });

  const GetRates = (payload: GetRatesRequest, options?: { enabled?: boolean }) =>
    useQuery<GetRatesResponse, ApiErrorResponse>({
      queryKey: ratesKeys.list(payload),
      queryFn: () => ratesService.GetRates(payload),
      enabled: options?.enabled ?? (!!payload.company_id && !!payload.module_code),
      refetchOnWindowFocus: false,
      retry: 1,
    });

  return {
    RegisterRates,
    GetRates,
  };
};
