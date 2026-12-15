import type { CreateAccessControlRequest } from "@app/modules/warehouse/domain/ApiContract/Requests/warehouse-requests/warehouse-managua/access-control/create-access-control";
import type { GetAccessControlRequest } from "@app/modules/warehouse/domain/ApiContract/Requests/warehouse-requests/warehouse-managua/access-control/get-access-control";
import type { GetReceptionEntranceDetailRequest } from "@app/modules/warehouse/domain/ApiContract/Requests/warehouse-requests/warehouse-managua/access-control/get-access-control-detail";
import type { UpdateReceptionEntranceRequest } from "@app/modules/warehouse/domain/ApiContract/Requests/warehouse-requests/warehouse-managua/access-control/update-access-control";
import type { ReceptionEntranceDetail } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/access-control/get-access-control-detail";
import type { GetReceptionEntrancesResponse } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/access-control/get-access-control";
import type { GenerateExitAccessControlRequest } from "@app/modules/warehouse/domain/ApiContract/Requests/warehouse-requests/warehouse-managua/access-control/generate-exit";

export interface DeleteReceptionEntranceRequest {
  company_id: string;
  module_code: string;
  reception_entrance_id: string;
}

export interface IAccessControl {
  getAccessControl(
    payload: GetAccessControlRequest,
  ): Promise<GetReceptionEntrancesResponse>;

  getAccessControlById(
    payload: GetReceptionEntranceDetailRequest,
  ): Promise<ReceptionEntranceDetail>;

  createAccessControl(payload: CreateAccessControlRequest): Promise<void>;

  updateAccessControl(payload: UpdateReceptionEntranceRequest): Promise<void>;

  deleteAccessControl(payload: DeleteReceptionEntranceRequest): Promise<void>;

  generateExitAccessControl(
    payload: GenerateExitAccessControlRequest,
  ): Promise<void>;
}
