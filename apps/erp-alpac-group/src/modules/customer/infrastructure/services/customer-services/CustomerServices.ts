import type { IHttpHandler } from "@app/core/ports";
import { cleanParams } from "@app/shared/utils/object.utils";
import type { ICustomerServices } from "@app/modules/customer/application/interfaces/ICustomerServices";
import type { GetCustomersRequest } from "@app/modules/customer/domain/ApiContract/Requests/customer-requests/get-customer.request";
import type { GetCustomerDetailRequest } from "@app/modules/customer/domain/ApiContract/Requests/customer-requests/get-customer-detail.request";
import type { RegisterCustomerRequest } from "@app/modules/customer/domain/ApiContract/Requests/customer-requests/create-customer.request";
import type { PatchCustomerRequest } from "@app/modules/customer/domain/ApiContract/Requests/customer-requests/patch-customer.request";
import type { DeleteCustomerRequest } from "@app/modules/customer/domain/ApiContract/Requests/customer-requests/delete-customer.request";
import type { GetAgenciesRequest } from "@app/modules/customer/domain/ApiContract/Requests/customer-requests/get-agencies.request";
import type { RegisterAgencyRequest } from "@app/modules/customer/domain/ApiContract/Requests/customer-requests/register-agency.request";
import type { CustomerDetailDto, CustomerIdResult, GetCustomersResponse } from "@app/modules/customer/domain/ApiContract/Responses/customer-responses/get-customer.response";
import type { AgencyDto, GetAgenciesResponse } from "@app/modules/customer/domain/ApiContract/Responses/customer-responses/get-agencies.response";

export class CustomerServices implements ICustomerServices {
  private readonly apiHandler: IHttpHandler;

  constructor(httpHandler: IHttpHandler) {
    this.apiHandler = httpHandler;
  }

  async GetCustomers(payload: GetCustomersRequest): Promise<GetCustomersResponse> {
    const { company_id, module_code, ...rest } = payload;
    const url = `/companies/${company_id}/modules/${module_code}/customers`;
    return await this.apiHandler.get<GetCustomersResponse>(url, { params: cleanParams(rest) });
  }

  async GetCustomerDetail(payload: GetCustomerDetailRequest): Promise<CustomerDetailDto> {
    const { company_id, module_code, customer_id } = payload;
    const url = `/companies/${company_id}/modules/${module_code}/customers/${customer_id}`;
    return await this.apiHandler.get<CustomerDetailDto>(url);
  }

  async RegisterCustomer(payload: RegisterCustomerRequest): Promise<CustomerIdResult> {
    const { company_id, module_code, ...rest } = payload;
    const url = `/companies/${company_id}/modules/${module_code}/customers`;
    // No se usa cleanParams: el contrato necesita conservar arrays vacíos (ej. contacts: []),
    // ceros y booleanos. JSON ya omite las propiedades undefined.
    return await this.apiHandler.post<CustomerIdResult>(url, rest);
  }

  async PatchCustomer(payload: PatchCustomerRequest): Promise<CustomerIdResult> {
    const { company_id, module_code, customer_id, ...rest } = payload;
    const url = `/companies/${company_id}/modules/${module_code}/customers/${customer_id}`;
    // No se usa cleanParams: `contacts: []` / `cost_center_ids: []` significan "reemplazar por vacío"
    // y los valores 0/false también son válidos en el PATCH.
    return await this.apiHandler.patch<CustomerIdResult>(url, rest);
  }

  async DeleteCustomer(payload: DeleteCustomerRequest): Promise<void> {
    const { company_id, module_code, customer_id } = payload;
    const url = `/companies/${company_id}/modules/${module_code}/customers/${customer_id}`;
    await this.apiHandler.delete<void>(url);
  }

  async GetAgencies(payload: GetAgenciesRequest): Promise<GetAgenciesResponse> {
    const { company_id, module_code, ...rest } = payload;
    const url = `/companies/${company_id}/modules/${module_code}/agencies`;
    return await this.apiHandler.get<GetAgenciesResponse>(url, { params: cleanParams(rest) });
  }

  async RegisterAgency(payload: RegisterAgencyRequest): Promise<AgencyDto> {
    const { company_id, module_code, ...rest } = payload;
    const url = `/companies/${company_id}/modules/${module_code}/agencies`;
    return await this.apiHandler.post<AgencyDto>(url, cleanParams(rest));
  }
}
