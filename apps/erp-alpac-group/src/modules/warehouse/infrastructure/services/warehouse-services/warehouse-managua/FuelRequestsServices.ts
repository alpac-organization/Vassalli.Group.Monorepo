import { cleanParams } from "@app/shared/utils/object.utils";

import type { IHttpHandler } from "@app/core/ports";
import type { IFuelRequestsServices } from "@app/modules/warehouse/application/interfaces/warehouse-interfaces/warehouse-managua/fuel-requests/IFuelRequestsServices";
import type { GetFuelRequestsRequest } from "@app/modules/warehouse/domain/ApiContract/Requests/warehouse-requests/warehouse-managua/fuel-requests/get-fuel-requests.request";
import type { GetFuelRequestDetailRequest } from "@app/modules/warehouse/domain/ApiContract/Requests/warehouse-requests/warehouse-managua/fuel-requests/get-fuel-request-detail.request";
import type { RegisterFuelRequest } from "@app/modules/warehouse/domain/ApiContract/Requests/warehouse-requests/warehouse-managua/fuel-requests/register-fuel-request.request";
import type { FuelRequestDetailDto, PagedFuelRequestsResponse } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/fuel-requests/fuel-requests.response";

export class FuelRequestsServices implements IFuelRequestsServices {
  private readonly httpClient: IHttpHandler;

  constructor(httpClient: IHttpHandler) {
    this.httpClient = httpClient;
  }

  async GetFuelRequests(payload: GetFuelRequestsRequest): Promise<PagedFuelRequestsResponse> {
    const { company_id, module_code, ...rest } = payload;

    return this.httpClient.get<PagedFuelRequestsResponse>(
      `/companies/${company_id}/modules/${module_code}/inventory/output-requests`,
      {
        params: cleanParams({
          ...rest,
          request_type: "Fuel",
        }),
      },
    );
  }

  async GetFuelRequestDetail(payload: GetFuelRequestDetailRequest): Promise<FuelRequestDetailDto> {
    const { company_id, module_code, fuel_request_id, ...rest } = payload;

    return this.httpClient.get<FuelRequestDetailDto>(
      `/companies/${company_id}/modules/${module_code}/inventory/output-requests/${fuel_request_id}/detail`,
      { params: cleanParams(rest) },
    );
  }

  async RegisterFuelRequest(payload: RegisterFuelRequest): Promise<string> {
    const { company_id, module_code, ...body } = payload;

    const requestBody = cleanParams({
      request_type: "Fuel",
      reason_use: "Operation",
      justification: body.justification,
      warehouse_id: body.warehouse_id,
      equipment_id: body.equipment_id,
      customer_id: body.customer_id,
      items: [
        cleanParams({
          product_stock_id: body.product_stock_id,
          amount: body.requested_quantity,
          equipment_id: body.equipment_id,
          mileage_km: body.mileage,
          engine_hours: body.engine_hours,
        }),
      ],
    });

    return this.httpClient.post<string>(
      `/companies/${company_id}/modules/${module_code}/inventory/output-requests`,
      requestBody,
    );
  }
}
