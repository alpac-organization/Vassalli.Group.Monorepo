import type { DestinationType } from "./assignment-enums";
import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface CreateAssignmentBody {
  warehouse_id?: string;
  observations?: string;
  merchandise?: string;
  merchandise_description?: string;
  destination_type?: DestinationType | number;
}

export interface CreateAssignmentRequest
  extends CreateAssignmentBody,
    BaseRequest {
  operational_order_id: string;
}
