import type { IHttpHandler } from "@app/core/ports";
import { cleanParams } from "@app/shared/utils/object.utils";
import type { IRatesServices } from "@app/modules/rates/application/interfaces/IRatesServices";
import type { RegisterRatesRequest } from "@app/modules/rates/domain/ApiContract/Requests/general-rates/register-general-rates.request";
import type { GetRatesRequest } from "@app/modules/rates/domain/ApiContract/Requests/general-rates/get-general-rates.request";
import type { GetRatesResponse } from "@app/modules/rates/domain/ApiContract/Responses/general-rates/get-general-rates.response";

export class RatesServices implements IRatesServices {
  private readonly apiHandler: IHttpHandler;

  constructor(httpHandler: IHttpHandler) {
    this.apiHandler = httpHandler;
  }

  async RegisterRates(payload: RegisterRatesRequest): Promise<void> {
    const { company_id, module_code, customer_id, ...rest } = payload;
    const url = customer_id
      ? `/companies/${company_id}/modules/${module_code}/rates/customer/${customer_id}`
      : `/companies/${company_id}/modules/${module_code}/rates`;
    await this.apiHandler.post<void>(url, cleanParams(rest));
  }

  async GetRates(payload: GetRatesRequest): Promise<GetRatesResponse> {
    const { company_id, module_code, customer_id, ...rest } = payload;
    const url = customer_id
      ? `/companies/${company_id}/modules/${module_code}/rates/customer/${customer_id}`
      : `/companies/${company_id}/modules/${module_code}/rates`;
    return await this.apiHandler.get<GetRatesResponse>(url, { params: cleanParams(rest) });
  }
}
