import { httpHandler } from "@app/core/adapters";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import type {
  ApproveAdvanceRequest,
  GetAdvanceDetailsRequest,
} from "@app/modules/payroll/domain/ApiContract/Requests/christmas-bonus-requests/advance-action.request";
import type { CancelAdvanceRequest } from "@app/modules/payroll/domain/ApiContract/Requests/christmas-bonus-requests/cancel-advance.request";
import type { GetAdvancePreviewRequest } from "@app/modules/payroll/domain/ApiContract/Requests/christmas-bonus-requests/get-advance-preview.request";
import type { GetAdvancesRequest } from "@app/modules/payroll/domain/ApiContract/Requests/christmas-bonus-requests/get-advances.request";
import type { PayAdvanceRequest } from "@app/modules/payroll/domain/ApiContract/Requests/christmas-bonus-requests/pay-advance.request";
import type { RequestAdvanceRequest } from "@app/modules/payroll/domain/ApiContract/Requests/christmas-bonus-requests/request-advance.request";
import type { ChristmasBonusAdvanceDto } from "@app/modules/payroll/domain/ApiContract/Responses/christmas-bonus-responses/christmas-bonus-advance.response";
import { ChristmasBonusServices } from "@app/modules/payroll/infrastructure/services/christmas-bonus-services/ChristmasBonusServices";
import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";

const christmasBonusServices = new ChristmasBonusServices(httpHandler);

const ADVANCES_STALE_TIME = 1000 * 60 * 2;

export type UseChristmasBonusAdvanceProps = {
  advancesFilters?: GetAdvancesRequest;
  advanceDetailFilters?: GetAdvanceDetailsRequest;
  advancePreviewFilters?: GetAdvancePreviewRequest;
};

const hasBaseParams = (filters?: { company_id?: string; module_code?: string }) =>
  Boolean(filters?.company_id?.trim() && filters.module_code?.trim());

const isAdvancesListEnabled = (filters?: GetAdvancesRequest) =>
  hasBaseParams(filters) && Boolean(filters?.page_number);

const isAdvanceDetailsEnabled = (filters?: GetAdvanceDetailsRequest) =>
  hasBaseParams(filters) && Boolean(filters?.advance_id);

const isAdvancePreviewEnabled = (filters?: GetAdvancePreviewRequest) =>
  hasBaseParams(filters) && Boolean(filters?.collaborator_id);

const invalidateAdvanceQueries = (queryClient: QueryClient) => {
  queryClient.invalidateQueries({
    queryKey: ["christmas-bonus-advances"],
    refetchType: "all",
  });
  queryClient.invalidateQueries({
    queryKey: ["christmas-bonus-advance-details"],
    refetchType: "all",
  });
  queryClient.invalidateQueries({
    queryKey: ["christmas-bonus-advance-preview"],
    refetchType: "all",
  });
};

export const useChristmasBonusAdvance = (props?: UseChristmasBonusAdvanceProps) => {
  const queryClient = useQueryClient();

  const { advancesFilters, advanceDetailFilters, advancePreviewFilters } =
    props || {};

  const GetAdvances = useQuery({
    queryKey: ["christmas-bonus-advances", advancesFilters],
    queryFn: () => christmasBonusServices.getAdvances(advancesFilters!),
    staleTime: ADVANCES_STALE_TIME,
    enabled: isAdvancesListEnabled(advancesFilters),
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    retry: 1,
  });

  const GetAdvanceDetails = useQuery({
    queryKey: ["christmas-bonus-advance-details", advanceDetailFilters],
    queryFn: () => christmasBonusServices.getAdvanceDetails(advanceDetailFilters!),
    enabled: isAdvanceDetailsEnabled(advanceDetailFilters),
    refetchOnWindowFocus: false,
    retry: 1,
  });

  const GetAdvancePreview = useQuery({
    queryKey: ["christmas-bonus-advance-preview", advancePreviewFilters],
    queryFn: () => christmasBonusServices.getAdvancePreview(advancePreviewFilters!),
    enabled: isAdvancePreviewEnabled(advancePreviewFilters),
    staleTime: 0,
    refetchOnWindowFocus: false,
    retry: 0,
  });

  const RequestAdvance = useMutation<
    ChristmasBonusAdvanceDto,
    ApiErrorResponse,
    RequestAdvanceRequest
  >({
    mutationKey: ["christmas-bonus-request-advance"],
    mutationFn: (payload) => christmasBonusServices.requestAdvance(payload),
    onSuccess: () => invalidateAdvanceQueries(queryClient),
  });

  const ApproveAdvance = useMutation<
    ChristmasBonusAdvanceDto,
    ApiErrorResponse,
    ApproveAdvanceRequest
  >({
    mutationKey: ["christmas-bonus-approve-advance"],
    mutationFn: (payload) => christmasBonusServices.approveAdvance(payload),
    onSuccess: () => invalidateAdvanceQueries(queryClient),
  });

  const PayAdvance = useMutation<
    ChristmasBonusAdvanceDto,
    ApiErrorResponse,
    PayAdvanceRequest
  >({
    mutationKey: ["christmas-bonus-pay-advance"],
    mutationFn: (payload) => christmasBonusServices.payAdvance(payload),
    onSuccess: () => invalidateAdvanceQueries(queryClient),
  });

  const CancelAdvance = useMutation<
    ChristmasBonusAdvanceDto,
    ApiErrorResponse,
    CancelAdvanceRequest
  >({
    mutationKey: ["christmas-bonus-cancel-advance"],
    mutationFn: (payload) => christmasBonusServices.cancelAdvance(payload),
    onSuccess: () => invalidateAdvanceQueries(queryClient),
  });

  return {
    GetAdvances,
    GetAdvanceDetails,
    GetAdvancePreview,
    RequestAdvance,
    ApproveAdvance,
    PayAdvance,
    CancelAdvance,
  };
};
