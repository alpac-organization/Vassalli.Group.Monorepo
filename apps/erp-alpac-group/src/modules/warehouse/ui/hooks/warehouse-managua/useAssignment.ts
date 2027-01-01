import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { warehouseHttpHandler } from "@app/core/adapters/axiosAdapter";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";

import { WarehouseAssignmentServices } from "@app/modules/warehouse/infrastructure/services/warehouse-services/warehouse-managua/AssignmentServices";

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
import type { CreateAssignmentResponse } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/warehouse-assignment/create-assignment";

const warehouseAssignmentServices = new WarehouseAssignmentServices(
  warehouseHttpHandler,
);

type UseWarehouseAssignmentProps = {
  payloadAssignmentDetailsByCode?: AssignmentDetailsByCodeRequest | null,
  payloadAssignments?: GetAssignmentsRequest | null;
  payloadAssignmentDetails?: GetAssignmentDetailsRequest | null;
  payloadPositionDetail?: GetPositionDetailRequest | null;
};

export const useWarehouseAssignment = (props?: UseWarehouseAssignmentProps) => {

  const {
    payloadAssignments,
    payloadAssignmentDetails,
    payloadAssignmentDetailsByCode,
    payloadPositionDetail,
  } = props ?? {};

  const queryClient = useQueryClient();

  const GetAssignmentDetailsByCode = useQuery<AssignmentDetailsByCode, ApiErrorResponse>({
    queryKey: ["assignments_details_by_code", payloadAssignmentDetailsByCode],
    queryFn: () => warehouseAssignmentServices.getAssignmentDetailsByCode(payloadAssignmentDetailsByCode as AssignmentDetailsByCodeRequest),
    enabled: Boolean(
      payloadAssignmentDetailsByCode?.company_id &&
      payloadAssignmentDetailsByCode?.module_code &&
      payloadAssignmentDetailsByCode?.assignment_code,
    ),
    staleTime: 1000 * 60 * 2,
    refetchOnWindowFocus: false,
    retry: 1,
  });


  const GetAssignments = useQuery<GetAssignmentsResponse, ApiErrorResponse>({
    queryKey: ["assignments", payloadAssignments],
    queryFn: () =>
      warehouseAssignmentServices.getAssignments(
        payloadAssignments as GetAssignmentsRequest,
      ),
    enabled: Boolean(
      payloadAssignments?.company_id &&
        payloadAssignments?.module_code,
    ),
    staleTime: 1000 * 60 * 2,
    refetchOnWindowFocus: false,
    retry: 1,
  });

  const GetAssignmentDetails = useQuery<
    GetAssignmentDetailsResponse,
    ApiErrorResponse
  >({
    queryKey: ["assignment-details", payloadAssignmentDetails],
    queryFn: () =>
      warehouseAssignmentServices.getAssignmentDetails(
        payloadAssignmentDetails as GetAssignmentDetailsRequest,
      ),
    enabled: Boolean(
      payloadAssignmentDetails?.company_id &&
        payloadAssignmentDetails?.module_code &&
        payloadAssignmentDetails?.operational_order_id &&
        payloadAssignmentDetails?.assignment_id,
    ),
    staleTime: 1000 * 60 * 2,
    refetchOnWindowFocus: false,
    retry: 1,
  });

  const GetPositionDetail = useQuery<
    PositionDetailResponse,
    ApiErrorResponse
  >({
    queryKey: ["position-detail", payloadPositionDetail],
    queryFn: () =>
      warehouseAssignmentServices.getPositionDetail(
        payloadPositionDetail as GetPositionDetailRequest,
      ),
    enabled: Boolean(
      payloadPositionDetail?.company_id &&
        payloadPositionDetail?.module_code &&
        payloadPositionDetail?.position_id,
    ),
    staleTime: 1000 * 60 * 2,
    refetchOnWindowFocus: false,
    retry: false,
  });

  const CreateAssignment = useMutation<
    CreateAssignmentResponse,
    ApiErrorResponse,
    CreateAssignmentRequest
  >({
    mutationFn: (payload) =>
      warehouseAssignmentServices.createAssignment(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["assignments"],
      });
      queryClient.invalidateQueries({
        queryKey: ["operational-orders-available-for-assignment"],
      });
      queryClient.invalidateQueries({
        queryKey: ["operational-orders"],
      });
    },
  });

  const UpdateAssignment = useMutation<
    void,
    ApiErrorResponse,
    UpdateAssignmentRequest
  >({
    mutationFn: (payload) =>
      warehouseAssignmentServices.updateAssignment(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["assignments"],
      });
      queryClient.invalidateQueries({
        queryKey: ["assignment-details"],
      });
    },
  });

  const DeleteAssignment = useMutation<
    void,
    ApiErrorResponse,
    DeleteAssignmentRequest
  >({
    mutationFn: (payload) =>
      warehouseAssignmentServices.deleteAssignment(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["assignments"],
      });
    },
  });

  const AssignPositions = useMutation<
    AssignPositionsResponse,
    ApiErrorResponse,
    AssignPositionsRequest
  >({
    mutationFn: (payload) =>
      warehouseAssignmentServices.assignPositions(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["assignments"],
      });
      queryClient.invalidateQueries({
        queryKey: ["assignment-details"],
      });
    },
  });

  const SendToUnloading = useMutation<
    void,
    ApiErrorResponse,
    SendToUnloadingRequest
  >({
    mutationFn: (payload) =>
      warehouseAssignmentServices.sendToUnloading(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["assignments"],
      });
      queryClient.invalidateQueries({
        queryKey: ["assignment-details"],
      });
    },
  });

  const StartTask = useMutation<
    void,
    ApiErrorResponse,
    StartTaskRequest
  >({
    mutationFn: (payload) =>
      warehouseAssignmentServices.startTask(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["assignments"],
      });
      queryClient.invalidateQueries({
        queryKey: ["assignment-details"],
      });
    },
  });

  const FinishTask = useMutation<
    void,
    ApiErrorResponse,
    FinishTaskRequest
  >({
    mutationFn: (payload) =>
      warehouseAssignmentServices.finishTask(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["assignments"],
      });
      queryClient.invalidateQueries({
        queryKey: ["assignment-details"],
      });
    },
  });

  return {
    GetAssignments,
    GetAssignmentDetails,
    CreateAssignment,
    UpdateAssignment,
    DeleteAssignment,
    AssignPositions,
    SendToUnloading,
    StartTask,
    FinishTask,
    GetPositionDetail,
    GetAssignmentDetailsByCode
  };
};
