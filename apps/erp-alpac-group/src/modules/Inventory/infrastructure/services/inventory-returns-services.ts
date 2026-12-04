import { cleanParams } from "@app/shared/utils/object.utils";

import type { IHttpHandler } from "@app/core/ports";
import type {
  CreateInventoryReturnRequest,
  GetInventoryReturnDetailRequest,
  GetInventoryReturnsRequest,
  ReceiveInventoryReturnRequest,
  ResolveInventoryReturnRequest,
  ReviewInventoryReturnRequest,
} from "@app/modules/Inventory/domain/api-contract/requests/inventory-returns.request";
import type {
  InventoryReturnDetailDto,
  PagedInventoryReturnsResponse,
} from "@app/modules/Inventory/domain/api-contract/responses/inventory-returns.response";

export class InventoryReturnsServices {
  private readonly httpClient: IHttpHandler;

  constructor(httpClient: IHttpHandler) {
    this.httpClient = httpClient;
  }

  async GetInventoryReturns(
    payload: GetInventoryReturnsRequest,
  ): Promise<PagedInventoryReturnsResponse> {
    const { company_id, module_code, ...rest } = payload;

    return this.httpClient.get<PagedInventoryReturnsResponse>(
      `/companies/${company_id}/modules/${module_code}/inventory/inventory-returns`,
      {
        params: cleanParams(rest),
      },
    );
  }

  async GetInventoryReturnDetail(
    payload: GetInventoryReturnDetailRequest,
  ): Promise<InventoryReturnDetailDto> {
    const { company_id, module_code, inventory_return_id } = payload;

    return this.httpClient.get<InventoryReturnDetailDto>(
      `/companies/${company_id}/modules/${module_code}/inventory/inventory-returns/${inventory_return_id}/detail`,
    );
  }

  async CreateInventoryReturn(
    payload: CreateInventoryReturnRequest,
  ): Promise<{ inventory_return_id: string }> {
    const { company_id, module_code, ...body } = payload;

    return this.httpClient.post<{ inventory_return_id: string }>(
      `/companies/${company_id}/modules/${module_code}/inventory/inventory-returns`,
      cleanParams(body),
    );
  }

  async ReviewInventoryReturn(payload: ReviewInventoryReturnRequest): Promise<void> {
    const { company_id, module_code, inventory_return_id, ...body } = payload;

    return this.httpClient.post<void>(
      `/companies/${company_id}/modules/${module_code}/inventory/inventory-returns/${inventory_return_id}/review`,
      cleanParams(body),
    );
  }

  async ReceiveInventoryReturn(payload: ReceiveInventoryReturnRequest): Promise<void> {
    const { company_id, module_code, inventory_return_id, ...body } = payload;

    return this.httpClient.post<void>(
      `/companies/${company_id}/modules/${module_code}/inventory/inventory-returns/${inventory_return_id}/receive`,
      cleanParams(body),
    );
  }

  async ResolveInventoryReturn(payload: ResolveInventoryReturnRequest): Promise<void> {
    const { company_id, module_code, inventory_return_id, ...body } = payload;

    return this.httpClient.post<void>(
      `/companies/${company_id}/modules/${module_code}/inventory/inventory-returns/${inventory_return_id}/resolve`,
      cleanParams(body),
    );
  }
}
