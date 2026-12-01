import type { IHttpHandler } from "@app/core/ports";
import { cleanParams } from "@app/shared/utils/object.utils";
import type { ICustomerServices } from "@app/modules/customer/application/interfaces/ICustomerServices";
import type { GetCustomersRequest } from "@app/modules/customer/domain/ApiContract/Requests/customer-requests/get-customer.request";
import type { GetCustomerDetailRequest } from "@app/modules/customer/domain/ApiContract/Requests/customer-requests/get-customer-detail.request";
import type { RegisterCustomerRequest } from "@app/modules/customer/domain/ApiContract/Requests/customer-requests/create-customer.request";
import type { PatchCustomerRequest } from "@app/modules/customer/domain/ApiContract/Requests/customer-requests/patch-customer.request";
import type { DeleteCustomerRequest } from "@app/modules/customer/domain/ApiContract/Requests/customer-requests/delete-customer.request";
import type { GetConsigneesRequest } from "@app/modules/customer/domain/ApiContract/Requests/customer-requests/get-consignees.request";
import type { RegisterConsigneeRequest } from "@app/modules/customer/domain/ApiContract/Requests/customer-requests/register-consignee.request";
import type { CustomerDetailDto, CustomerIdResult, GetCustomersResponse } from "@app/modules/customer/domain/ApiContract/Responses/customer-responses/get-customer.response";
import type { ConsigneeDto, GetConsigneesResponse } from "@app/modules/customer/domain/ApiContract/Responses/customer-responses/get-consignees.response";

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
    return await this.apiHandler.post<CustomerIdResult>(url, cleanParams(rest));
  }

  async PatchCustomer(payload: PatchCustomerRequest): Promise<CustomerIdResult> {
    const { company_id, module_code, customer_id, ...rest } = payload;
    const url = `/companies/${company_id}/modules/${module_code}/customers/${customer_id}`;
    return await this.apiHandler.patch<CustomerIdResult>(url, cleanParams(rest));
  }

  async DeleteCustomer(payload: DeleteCustomerRequest): Promise<void> {
    const { company_id, module_code, customer_id } = payload;
    const url = `/companies/${company_id}/modules/${module_code}/customers/${customer_id}`;
    await this.apiHandler.delete<void>(url);
  }

  async GetConsignees(payload: GetConsigneesRequest): Promise<GetConsigneesResponse> {
    const { company_id, module_code, ...rest } = payload;
    const url = `/companies/${company_id}/modules/${module_code}/consignees`;
    return await this.apiHandler.get<GetConsigneesResponse>(url, { params: cleanParams(rest) });
  }

  async RegisterConsignee(payload: RegisterConsigneeRequest): Promise<ConsigneeDto> {
    const { company_id, module_code, ...rest } = payload;
    const url = `/companies/${company_id}/modules/${module_code}/consignees`;
    return await this.apiHandler.post<ConsigneeDto>(url, cleanParams(rest));
  }
}
