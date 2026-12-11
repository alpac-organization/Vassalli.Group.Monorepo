import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export type AuthorizedDriverInputStatus = "active" | "blocked";

export interface AuthorizedDriverInput {
  client_name: string;
  driver_name: string;
  id_number: string;
  phone: string;
  license_expiration: string;
  truck_plate: string;
  trailer_plate: string;
  truck_description: string;
  container_seal?: string;
  entry_reason: string;
  order_reference: string;
  pass_type: string;
  pass_expiration: string;
  status: AuthorizedDriverInputStatus;
}

export interface BulkSaveAuthorizedDriversRequest extends BaseRequest {
  file_name: string;
  replace_all?: boolean;
  records: AuthorizedDriverInput[];
}
