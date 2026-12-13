import { warehouseHttpHandler } from "@app/core/adapters/axiosAdapter";
import { cleanParams } from "@app/shared/utils/object.utils";

import type { IHttpHandler } from "@app/core/ports";
import type {
   GetEquipmentRequest,
   PagedEquipmentResponse,
} from "./equipment.types";

export class EquipmentService {
   private readonly httpHandler: IHttpHandler;

   constructor(httpHandler: IHttpHandler) {
      this.httpHandler = httpHandler;
   }

   async getEquipments(
      payload: GetEquipmentRequest,
   ): Promise<PagedEquipmentResponse> {
      const { company_id, module_code, ...rest } = payload;

      return this.httpHandler.get<PagedEquipmentResponse>(
         `/companies/${company_id}/modules/${module_code}/equipment`,
         { params: cleanParams(rest) },
      );
   }
}

export const equipmentService = new EquipmentService(warehouseHttpHandler);
