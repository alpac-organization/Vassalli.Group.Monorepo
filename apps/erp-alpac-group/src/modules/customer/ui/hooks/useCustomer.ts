import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { warehouseHttpHandler } from "@app/core/adapters";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import { CustomerServices } from "@app/modules/customer/infrastructure/services/customer-services/CustomerServices";
import type { GetCustomersRequest } from "@app/modules/customer/domain/ApiContract/Requests/customer-requests/get-customer.request";
import type { GetCustomerDetailRequest } from "@app/modules/customer/domain/ApiContract/Requests/customer-requests/get-customer-detail.request";
import type { RegisterCustomerRequest } from "@app/modules/customer/domain/ApiContract/Requests/customer-requests/create-customer.request";
import type { PatchCustomerRequest } from "@app/modules/customer/domain/ApiContract/Requests/customer-requests/patch-customer.request";
import type { DeleteCustomerRequest } from "@app/modules/customer/domain/ApiContract/Requests/customer-requests/delete-customer.request";
import type { GetConsigneesRequest } from "@app/modules/customer/domain/ApiContract/Requests/customer-requests/get-consignees.request";
import type { RegisterConsigneeRequest } from "@app/modules/customer/domain/ApiContract/Requests/customer-requests/register-consignee.request";
import type { CustomerDetailDto, CustomerIdResult, GetCustomersResponse } from "@app/modules/customer/domain/ApiContract/Responses/customer-responses/get-customer.response";
import type { ConsigneeDto, GetConsigneesResponse } from "@app/modules/customer/domain/ApiContract/Responses/customer-responses/get-consignees.response";

const customerService = new CustomerServices(warehouseHttpHandler);

export const customerKeys = {
  all: ["customers"] as const,
  list: (payload: GetCustomersRequest) => [...customerKeys.all, "list", payload] as const,
  detail: (payload: GetCustomerDetailRequest) => [...customerKeys.all, "detail", payload] as const,
  consignees: (payload: GetConsigneesRequest) => ["consignees", payload] as const,
};

export const useCustomer = () => {
  const queryClient = useQueryClient();

  const GetCustomers = (payload: GetCustomersRequest, options?: { enabled?: boolean }) =>
    useQuery<GetCustomersResponse, ApiErrorResponse>({
      queryKey: customerKeys.list(payload),
      queryFn: () => customerService.GetCustomers(payload),
      enabled: options?.enabled ?? (!!payload.company_id && !!payload.module_code),
      refetchOnWindowFocus: false,
      retry: 1,
    });

  const GetCustomerDetail = (payload: GetCustomerDetailRequest, options?: { enabled?: boolean }) =>
    useQuery<CustomerDetailDto, ApiErrorResponse>({
      queryKey: customerKeys.detail(payload),
      queryFn: () => customerService.GetCustomerDetail(payload),
      enabled: options?.enabled ?? (!!payload.company_id && !!payload.module_code && !!payload.customer_id),
      refetchOnWindowFocus: false,
      retry: 1,
    });

  const RegisterCustomer = useMutation<CustomerIdResult, ApiErrorResponse, RegisterCustomerRequest>({
    mutationFn: (payload) => customerService.RegisterCustomer(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: customerKeys.all }),
  });

  const PatchCustomer = useMutation<CustomerIdResult, ApiErrorResponse, PatchCustomerRequest>({
    mutationFn: (payload) => customerService.PatchCustomer(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: customerKeys.all }),
  });

  const DeleteCustomer = useMutation<void, ApiErrorResponse, DeleteCustomerRequest>({
    mutationFn: (payload) => customerService.DeleteCustomer(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: customerKeys.all }),
  });

  const GetConsignees = (payload: GetConsigneesRequest, options?: { enabled?: boolean }) =>
    useQuery<GetConsigneesResponse, ApiErrorResponse>({
      queryKey: customerKeys.consignees(payload),
      queryFn: () => customerService.GetConsignees(payload),
      enabled: options?.enabled ?? (!!payload.company_id && !!payload.module_code),
      refetchOnWindowFocus: false,
      retry: 1,
    });

  const RegisterConsignee = useMutation<ConsigneeDto, ApiErrorResponse, RegisterConsigneeRequest>({
    mutationFn: (payload) => customerService.RegisterConsignee(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["consignees"] }),
  });

  return {
    GetCustomers,
    GetCustomerDetail,
    RegisterCustomer,
    PatchCustomer,
    DeleteCustomer,
    GetConsignees,
    RegisterConsignee,
  };
};
