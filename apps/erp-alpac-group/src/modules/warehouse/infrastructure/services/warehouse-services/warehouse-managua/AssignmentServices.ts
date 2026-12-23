import { cleanParams } from "@app/shared/utils/object.utils";
import type { IHttpHandler } from "@app/core/ports";
import type { IWarehouseAssignmentServices } from "@app/modules/warehouse/application/interfaces/warehouse-interfaces/warehouse-managua/warehouse-assignment/IAssignmentServices";

import type { CreateAssignmentRequest } from "@app/modules/warehouse/domain/ApiContract/Requests/warehouse-requests/warehouse-managua/warehouse-assignment/create-assignment";
import type { GetAssignmentsRequest } from "@app/modules/warehouse/domain/ApiContract/Requests/warehouse-requests/warehouse-managua/warehouse-assignment/get-assignments";
import type { GetAssignmentDetailsRequest } from "@app/modules/warehouse/domain/ApiContract/Requests/warehouse-requests/warehouse-managua/warehouse-assignment/get-assignment-details";
import type { UpdateAssignmentRequest } from "@app/modules/warehouse/domain/ApiContract/Requests/warehouse-requests/warehouse-managua/warehouse-assignment/update-assignment";
import type { DeleteAssignmentRequest } from "@app/modules/warehouse/domain/ApiContract/Requests/warehouse-requests/warehouse-managua/warehouse-assignment/delete-assignment";
import type { AssignPositionsRequest } from "@app/modules/warehouse/domain/ApiContract/Requests/warehouse-requests/warehouse-managua/warehouse-assignment/assign-positions";
import type { SendToUnloadingRequest } from "@app/modules/warehouse/domain/ApiContract/Requests/warehouse-requests/warehouse-managua/warehouse-assignment/send-to-unloading";
import type { StartTaskRequest } from "@app/modules/warehouse/domain/ApiContract/Requests/warehouse-requests/warehouse-managua/warehouse-assignment/start-task";
import type { FinishTaskRequest } from "@app/modules/warehouse/domain/ApiContract/Requests/warehouse-requests/warehouse-managua/warehouse-assignment/finish-task";
import type { GetPositionDetailRequest } from "@app/modules/warehouse/domain/ApiContract/Requests/warehouse-requests/warehouse-managua/warehouse-assignment/get-position-detail";

import type { GetAssignmentsResponse } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/warehouse-assignment/get-assignments";
import type { GetAssignmentDetailsResponse } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/warehouse-assignment/get-assignment-details";
import type { AssignPositionsResponse } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/warehouse-assignment/assign-positions";
import type { PositionDetailResponse } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/warehouse-assignment/get-position-detail";
import type { AssignmentDetailsByCodeRequest } from "@app/modules/warehouse/domain/ApiContract/Requests/warehouse-requests/warehouse-managua/warehouse-assignment/get-assignment-details-by-code";
import type { AssignmentDetailsByCode } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/warehouse-assignment/get-assignment-details-by-code";

export class WarehouseAssignmentServices
  implements IWarehouseAssignmentServices
{
  private readonly httpHandler: IHttpHandler;

  constructor(httpHandler: IHttpHandler) {
    this.httpHandler = httpHandler;
  }

  public async getAssignmentDetailsByCode(payload: AssignmentDetailsByCodeRequest): Promise<AssignmentDetailsByCode> {
    try {
      const { assignment_code, company_id, module_code } = payload;

      return this.httpHandler.get<AssignmentDetailsByCode>(`/companies/${company_id}/modules/${module_code}/assignments/code?assignment_code=${assignment_code}`);
    }
    catch (error) {
      throw error;
    }
  }

  public async getAssignments(
    payload: GetAssignmentsRequest,
  ): Promise<GetAssignmentsResponse> {
    const {
      company_id,
      module_code,
      operational_order_id,
      ...queryParams
    } = payload;
    const url = `/companies/${company_id}/modules/${module_code}/assignments`;
    const params = cleanParams({
      ...queryParams,
      operational_order_id,
    });
    return this.httpHandler.get<GetAssignmentsResponse>(url, {
      params,
    });
  }

  public async getAssignmentDetails(
    payload: GetAssignmentDetailsRequest,
  ): Promise<GetAssignmentDetailsResponse> {
    const {
      company_id,
      module_code,
      operational_order_id,
      assignment_id,
    } = payload;
    const url = `/companies/${company_id}/modules/${module_code}/operational-orders/${operational_order_id}/assignments/${assignment_id}/details`;
    return this.httpHandler.get<GetAssignmentDetailsResponse>(url);
  }

  public async createAssignment(
    payload: CreateAssignmentRequest,
  ): Promise<void> {
    const {
      company_id,
      module_code,
      operational_order_id,
      ...body
    } = payload;
    const url = `/companies/${company_id}/modules/${module_code}/operational-orders/${operational_order_id}/assignments`;

    const requestBody = {
      warehouse_id: body.warehouse_id,
      observations: body.observations,
      merchandise: body.merchandise,
      merchandise_description: body.merchandise_description,
      destination_type: body.destination_type,
    };

    return this.httpHandler.post<void>(url, cleanParams(requestBody));
  }

  public async updateAssignment(
    payload: UpdateAssignmentRequest,
  ): Promise<void> {
    const {
      company_id,
      module_code,
      operational_order_id,
      assignment_id,
      ...body
    } = payload;
    const url = `/companies/${company_id}/modules/${module_code}/operational-orders/${operational_order_id}/assignments/${assignment_id}`;

    const requestBody = {
      observations: body.observations,
      merchandise: body.merchandise,
      merchandise_description: body.merchandise_description,
      warehouse_id: body.warehouse_id,
      destination_type: body.destination_type,
    };

    return this.httpHandler.patch<void>(url, cleanParams(requestBody));
  }

  public async deleteAssignment(
    payload: DeleteAssignmentRequest,
  ): Promise<void> {
    const {
      company_id,
      module_code,
      operational_order_id,
      assignment_id,
    } = payload;
    const url = `/companies/${company_id}/modules/${module_code}/operational-orders/${operational_order_id}/assignments/${assignment_id}`;
    return this.httpHandler.delete<void>(url);
  }

  public async assignPositions(
    payload: AssignPositionsRequest,
  ): Promise<AssignPositionsResponse> {
    const {
      company_id,
      module_code,
      operational_order_id,
      assignment_id,
      ...body
    } = payload;
    const url = `/companies/${company_id}/modules/${module_code}/operational-orders/${operational_order_id}/assignments/${assignment_id}/assignment-resources`;
    return this.httpHandler.patch<AssignPositionsResponse>(
      url,
      cleanParams(body),
    );
  }

  public async sendToUnloading(
    payload: SendToUnloadingRequest,
  ): Promise<void> {
    const { company_id, module_code, operational_order_id, assignment_id } =
      payload;
    const url = `/companies/${company_id}/modules/${module_code}/operational-orders/${operational_order_id}/assignments/${assignment_id}/send-to-unloading`;
    return this.httpHandler.post<void>(url, {});
  }

  public async startTask(
    payload: StartTaskRequest,
  ): Promise<void> {
    const { company_id, module_code, operational_order_id, assignment_id } =
      payload;
    const url = `/companies/${company_id}/modules/${module_code}/operational-orders/${operational_order_id}/assignments/${assignment_id}/start-task`;
    return this.httpHandler.post<void>(url, {});
  }

  public async finishTask(
    payload: FinishTaskRequest,
  ): Promise<void> {
    const { company_id, module_code, operational_order_id, assignment_id } =
      payload;
    const url = `/companies/${company_id}/modules/${module_code}/operational-orders/${operational_order_id}/assignments/${assignment_id}/finish-task`;
    return this.httpHandler.post<void>(url, {});
  }

  public async getPositionDetail(
    payload: GetPositionDetailRequest,
  ): Promise<PositionDetailResponse> {
    const { company_id, module_code, position_id } = payload;
    const url = `/companies/${company_id}/modules/${module_code}/positions/${position_id}/position-detail`;
    return this.httpHandler.get<PositionDetailResponse>(url);
  }
}
