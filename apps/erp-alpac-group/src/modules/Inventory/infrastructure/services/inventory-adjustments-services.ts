import { cleanParams } from "@app/shared/utils/object.utils";
import type { IHttpHandler } from "@app/core/ports";
import type { PaginateBaseResponse } from "@app/shared/interfaces/paginate-base/paginate-base-response";
import type {
   CreateInventoryAdjustmentRequestPayload,
   CreateInventoryAdjustmentResponse,
   GetInventoryAdjustmentsRequest,
   InventoryAdjustmentRequestItem,
   ReviewInventoryAdjustmentPayload,
   ReviewInventoryAdjustmentResponse,
} from "@app/modules/Inventory/domain/api-contract/inventory-adjustment.types";

export class InventoryAdjustmentsServices {
   private readonly httpClient: IHttpHandler;

   constructor(httpClient: IHttpHandler) {
      this.httpClient = httpClient;
   }

   async CreateAdjustmentRequest(
      payload: CreateInventoryAdjustmentRequestPayload,
   ): Promise<CreateInventoryAdjustmentResponse> {
      const {
         company_id,
         module_code,
         physical_count_id,
         physical_count_line_id,
         ...body
      } = payload;

      return this.httpClient.post<CreateInventoryAdjustmentResponse>(
         `/companies/${company_id}/modules/${module_code}/reports/physical-counts/${physical_count_id}/lines/${physical_count_line_id}/adjustment-request`,
         body,
      );
   }

   async GetAdjustmentRequests(
      payload: GetInventoryAdjustmentsRequest,
   ): Promise<PaginateBaseResponse<InventoryAdjustmentRequestItem>> {
      const { company_id, module_code, ...rest } = payload;

      return this.httpClient.get<
         PaginateBaseResponse<InventoryAdjustmentRequestItem>
      >(`/companies/${company_id}/modules/${module_code}/inventory-adjustments`, {
         params: cleanParams(rest),
      });
   }

   async ReviewAdjustmentRequest(
      payload: ReviewInventoryAdjustmentPayload,
   ): Promise<ReviewInventoryAdjustmentResponse> {
      const { company_id, module_code, adjustment_request_id, ...body } = payload;

      return this.httpClient.post<ReviewInventoryAdjustmentResponse>(
         `/companies/${company_id}/modules/${module_code}/inventory-adjustments/${adjustment_request_id}/review`,
         body,
      );
   }
}
