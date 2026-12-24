import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";
import type { CreateAssignmentMerchandiseBody } from "./create-assignment";

export interface UpdateAssignmentMerchandiseBody
  extends CreateAssignmentMerchandiseBody {
  assignment_merchandise_id?: string | null;
  is_deleted?: boolean;
}

export interface UpdateAssignmentBody {
  observations?: string | null;
  merchandises?: UpdateAssignmentMerchandiseBody[];
}

export interface UpdateAssignmentRequest
  extends UpdateAssignmentBody,
    BaseRequest {
  operational_order_id: string;
  assignment_id: string;
}
