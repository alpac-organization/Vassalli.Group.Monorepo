import type { RegisterRatesRequest } from "@app/modules/rates/domain/ApiContract/Requests/general-rates/register-general-rates.request";
import type { GetRatesRequest } from "@app/modules/rates/domain/ApiContract/Requests/general-rates/get-general-rates.request";
import type { GetRatesResponse } from "@app/modules/rates/domain/ApiContract/Responses/general-rates/get-general-rates.response";

export interface IRatesServices {
  RegisterRates(payload: RegisterRatesRequest): Promise<void>;
  GetRates(payload: GetRatesRequest): Promise<GetRatesResponse>;
}
