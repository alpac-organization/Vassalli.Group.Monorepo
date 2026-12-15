import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export type ReceptionExitTarget = "Vehicle" | "Container" | "Both";

export interface RegisterReceptionExitPayload {
  exit_target?: ReceptionExitTarget;
  exit_at?: string;
}

export interface GenerateExitAccessControlRequest
  extends BaseRequest,
    RegisterReceptionExitPayload {
  reception_id?: string;
  reception_entrance_id?: string;
}
