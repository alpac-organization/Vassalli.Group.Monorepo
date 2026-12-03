import type { GetCustomersRequest } from "@app/modules/customer/domain/ApiContract/Requests/customer-requests/get-customer.request";
import type { GetCustomerDetailRequest } from "@app/modules/customer/domain/ApiContract/Requests/customer-requests/get-customer-detail.request";
import type { RegisterCustomerRequest } from "@app/modules/customer/domain/ApiContract/Requests/customer-requests/create-customer.request";
import type { PatchCustomerRequest } from "@app/modules/customer/domain/ApiContract/Requests/customer-requests/patch-customer.request";
import type { DeleteCustomerRequest } from "@app/modules/customer/domain/ApiContract/Requests/customer-requests/delete-customer.request";
import type { GetAgenciesRequest } from "@app/modules/customer/domain/ApiContract/Requests/customer-requests/get-agencies.request";
import type { RegisterAgencyRequest } from "@app/modules/customer/domain/ApiContract/Requests/customer-requests/register-agency.request";
import type { CustomerDetailDto, CustomerIdResult, GetCustomersResponse } from "@app/modules/customer/domain/ApiContract/Responses/customer-responses/get-customer.response";
import type { AgencyDto, GetAgenciesResponse } from "@app/modules/customer/domain/ApiContract/Responses/customer-responses/get-agencies.response";

export interface ICustomerServices {
  GetCustomers(payload: GetCustomersRequest): Promise<GetCustomersResponse>;
  GetCustomerDetail(payload: GetCustomerDetailRequest): Promise<CustomerDetailDto>;
  RegisterCustomer(payload: RegisterCustomerRequest): Promise<CustomerIdResult>;
  PatchCustomer(payload: PatchCustomerRequest): Promise<CustomerIdResult>;
  DeleteCustomer(payload: DeleteCustomerRequest): Promise<void>;
  GetAgencies(payload: GetAgenciesRequest): Promise<GetAgenciesResponse>;
  RegisterAgency(payload: RegisterAgencyRequest): Promise<AgencyDto>;
}
