import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface RegisterPlantAccessExitRequest extends BaseRequest {
  plant_access_id: string;
  observation?: string;
}
