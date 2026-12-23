import { cleanParams } from "@app/shared/utils/object.utils";

import type { IHttpHandler } from "@app/core/ports";
import type { ISupplyRequestsServices } from "@app/modules/warehouse/application/interfaces/warehouse-interfaces/warehouse-managua/supply-requests/ISupplyRequestsServices";
import type { GetSupplyRequestsRequest } from "@app/modules/warehouse/domain/ApiContract/Requests/warehouse-requests/warehouse-managua/supply-requests/get-supply-requests.request";
import type { GetSupplyRequestDetailRequest } from "@app/modules/warehouse/domain/ApiContract/Requests/warehouse-requests/warehouse-managua/supply-requests/get-supply-request-detail.request";
import type { RegisterSupplyRequest } from "@app/modules/warehouse/domain/ApiContract/Requests/warehouse-requests/warehouse-managua/supply-requests/register-supply-request.request";
import type { RegisterSupplyRequestManual } from "@app/modules/warehouse/domain/ApiContract/Requests/warehouse-requests/warehouse-managua/supply-requests/register-supply-request-manual.request";
import type { ApproveSupplyRequestRequest } from "@app/modules/warehouse/domain/ApiContract/Requests/warehouse-requests/warehouse-managua/supply-requests/approve-supply-request.request";
import type { DeclineSupplyRequestRequest } from "@app/modules/warehouse/domain/ApiContract/Requests/warehouse-requests/warehouse-managua/supply-requests/decline-supply-request.request";
import type { SupplyRequestDetailDto, PagedSupplyRequestsResponse } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/supply-requests/supply-requests.response";

export class SupplyRequestsServices implements ISupplyRequestsServices {
  private readonly httpClient: IHttpHandler;

  constructor(httpClient: IHttpHandler) {
    this.httpClient = httpClient;
  }

  async GetSupplyRequests(payload: GetSupplyRequestsRequest): Promise<PagedSupplyRequestsResponse> {
    const { company_id, module_code, ...rest } = payload;

    return this.httpClient.get<PagedSupplyRequestsResponse>(
      `/companies/${company_id}/modules/${module_code}/inventory/output-requests`,
      {
        params: cleanParams({
          ...rest,
          request_type: "Supply",
        }),
      },
    );
  }

  async GetSupplyRequestDetail(payload: GetSupplyRequestDetailRequest): Promise<SupplyRequestDetailDto> {
    const { company_id, module_code, supply_request_id, ...rest } = payload;

    return this.httpClient.get<SupplyRequestDetailDto>(
      `/companies/${company_id}/modules/${module_code}/inventory/output-requests/${supply_request_id}/detail`,
      {
        params: cleanParams(rest),
      },
    );
  }

  async RegisterSupplyRequest(payload: RegisterSupplyRequest): Promise<string> {
    const { company_id, module_code, ...body } = payload;

    const requestBody = cleanParams({
      request_type: "Supply",
      justification: body.justification,
      reason_use: body.reason_use,
      items: body.items.map((item) =>
        cleanParams({
          product_stock_id: item.product_stock_id,
          amount: item.amount,
          equipment_id: item.equipment_id,
          mileage_km: item.mileage_km,
          engine_hours: item.engine_hours,
        }),
      ),
    });

    return this.httpClient.post<string>(
      `/companies/${company_id}/modules/${module_code}/inventory/output-requests`,
      requestBody,
    );
  }

  async RegisterSupplyRequestManual(payload: RegisterSupplyRequestManual): Promise<string> {
    const { company_id, module_code, ...body } = payload;

    const requestBody = cleanParams({
      request_type: "Supply",
      justification: body.justification,
      warehouse_id: body.warehouse_id,
      items: body.items.map((item) =>
        cleanParams({
          product_stock_id: item.product_stock_id,
          amount: item.amount,
          equipment_id: item.equipment_id,
          mileage_km: item.mileage_km,
          engine_hours: item.engine_hours,
        }),
      ),
      reason_use: body.reason_use,
      equipment_id: body.equipment_id,
      customer_id: body.customer_id,
      duca_or_transport_order: body.duca_or_transport_order,
    });

    return this.httpClient.post<string>(
      `/companies/${company_id}/modules/${module_code}/inventory/output-requests`,
      requestBody,
    );
  }

  async ApproveSupplyRequest(payload: ApproveSupplyRequestRequest): Promise<void> {
    const { company_id, module_code, supply_request_id, ...body } = payload;

    const requestBody = cleanParams({
      code: body.code,
      reason_inventory_removal_id: body.reason_inventory_removal_id,
      observations: body.observations,
    });

    return this.httpClient.post<void>(
      `/companies/${company_id}/modules/${module_code}/inventory/output-requests/${supply_request_id}/approve`,
      requestBody,
    );
  }

  async DeclineSupplyRequest(payload: DeclineSupplyRequestRequest): Promise<void> {
    const { company_id, module_code, supply_request_id, ...body } = payload;

    const requestBody = cleanParams({
      code: body.code,
      observations: body.observations,
    });

    return this.httpClient.post<void>(
      `/companies/${company_id}/modules/${module_code}/inventory/output-requests/${supply_request_id}/decline`,
      requestBody,
    );
  }
}
