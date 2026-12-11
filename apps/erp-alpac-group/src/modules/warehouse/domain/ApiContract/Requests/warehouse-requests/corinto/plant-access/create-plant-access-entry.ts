import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface CreatePlantAccessEntryRequest extends BaseRequest {
  authorized_driver_id?: string;
  client_name: string;
  driver_name: string;
  id_number: string;
  truck_plate: string;
  trailer_plate?: string;
  is_override: boolean;
  observation?: string;
}
