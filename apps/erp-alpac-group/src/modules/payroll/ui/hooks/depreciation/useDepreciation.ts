import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { httpHandler } from "@app/core/adapters/axiosAdapter";
import { DepreciationServices } from "@app/modules/payroll/infrastructure/services/depreciation-services/DepreciationServices";

import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import type { UpsertDepreciationPolicyRequest } from "@app/modules/payroll/domain/ApiContract/Requests/depreciation-requests/upsert-depreciation-policy.request";
import type { GetBranchDepreciationPoliciesRequest } from "@app/modules/payroll/domain/ApiContract/Requests/depreciation-requests/get-branch-depreciation-policies.request";
import type { OpenDepreciationPeriodRequest } from "@app/modules/payroll/domain/ApiContract/Requests/depreciation-requests/open-depreciation-period.request";
import type { GetBranchDepreciationPeriodsRequest } from "@app/modules/payroll/domain/ApiContract/Requests/depreciation-requests/get-branch-depreciation-periods.request";
import type { DepreciationPeriodActionRequest } from "@app/modules/payroll/domain/ApiContract/Requests/depreciation-requests/depreciation-period-action.request";
import type { DepreciationPaymentsBatchActionRequest } from "@app/modules/payroll/domain/ApiContract/Requests/depreciation-requests/depreciation-payments-batch-action.request";
import type { GetDepreciationPreliminaryReportRequest } from "@app/modules/payroll/domain/ApiContract/Requests/depreciation-requests/get-depreciation-preliminary-report.request";
import type { GetDepreciationBranchHistoryRequest } from "@app/modules/payroll/domain/ApiContract/Requests/depreciation-requests/get-depreciation-branch-history.request";
import type { GetDepreciationCollaboratorHistoryRequest } from "@app/modules/payroll/domain/ApiContract/Requests/depreciation-requests/get-depreciation-collaborator-history.request";
import type {
   DepreciationPolicyResponse,
   GetBranchDepreciationPoliciesResponse,
} from "@app/modules/payroll/domain/ApiContract/Responses/depreciation-responses/depreciation-policy.response";
import type {
   DepreciationPeriodResponse,
   GetBranchDepreciationPeriodsResponse,
} from "@app/modules/payroll/domain/ApiContract/Responses/depreciation-responses/depreciation-period.response";
import type { GenerateDepreciationPaymentsResponse } from "@app/modules/payroll/domain/ApiContract/Responses/depreciation-responses/generate-depreciation-payments.response";
import type { DepreciationPaymentsBatchActionResponse } from "@app/modules/payroll/domain/ApiContract/Responses/depreciation-responses/depreciation-payments-batch-action.response";
import type { DepreciationPreliminaryReportResponse } from "@app/modules/payroll/domain/ApiContract/Responses/depreciation-responses/depreciation-preliminary-report.response";
import type { DepreciationBranchHistoryResponse } from "@app/modules/payroll/domain/ApiContract/Responses/depreciation-responses/depreciation-branch-history.response";
import type { DepreciationCollaboratorHistoryResponse } from "@app/modules/payroll/domain/ApiContract/Responses/depreciation-responses/depreciation-collaborator-history.response";

const depreciationServices = new DepreciationServices(httpHandler);

const DEPRECIATION_QUERY_KEY = "depreciation";

interface UseDepreciationProps {
   policiesPayload?: GetBranchDepreciationPoliciesRequest;
   periodsPayload?: GetBranchDepreciationPeriodsRequest;
   preliminaryReportPayload?: GetDepreciationPreliminaryReportRequest;
   branchHistoryPayload?: GetDepreciationBranchHistoryRequest;
   collaboratorHistoryPayload?: GetDepreciationCollaboratorHistoryRequest;
}

export const useDepreciation = (props?: UseDepreciationProps) => {
   const {
      policiesPayload,
      periodsPayload,
      preliminaryReportPayload,
      branchHistoryPayload,
      collaboratorHistoryPayload,
   } = props ?? {};

   const queryClient = useQueryClient();

   const invalidateDepreciation = () =>
      queryClient.invalidateQueries({ queryKey: [DEPRECIATION_QUERY_KEY] });


   const GetBranchPolicies = useQuery<
      GetBranchDepreciationPoliciesResponse,
      ApiErrorResponse
   >({
      queryKey: [DEPRECIATION_QUERY_KEY, "policies", policiesPayload],
      queryFn: () => depreciationServices.GetBranchPolicies(policiesPayload!),
      enabled: Boolean(policiesPayload?.branch_id),
      refetchOnWindowFocus: false,
      retry: 1,
   });

   const GetBranchPeriods = useQuery<
      GetBranchDepreciationPeriodsResponse,
      ApiErrorResponse
   >({
      queryKey: [DEPRECIATION_QUERY_KEY, "periods", periodsPayload],
      queryFn: () => depreciationServices.GetBranchPeriods(periodsPayload!),
      enabled: Boolean(periodsPayload?.branch_id),
      refetchOnWindowFocus: false,
      retry: 1,
   });

   const GetPreliminaryReport = useQuery<
      DepreciationPreliminaryReportResponse,
      ApiErrorResponse
   >({
      queryKey: [
         DEPRECIATION_QUERY_KEY,
         "preliminary-report",
         preliminaryReportPayload,
      ],
      queryFn: () =>
         depreciationServices.GetPreliminaryReport(preliminaryReportPayload!),
      enabled: Boolean(
         preliminaryReportPayload?.branch_id ||
            preliminaryReportPayload?.period_id,
      ),
      refetchOnWindowFocus: false,
      retry: 1,
   });

   const GetBranchHistory = useQuery<
      DepreciationBranchHistoryResponse,
      ApiErrorResponse
   >({
      queryKey: [DEPRECIATION_QUERY_KEY, "branch-history", branchHistoryPayload],
      queryFn: () =>
         depreciationServices.GetBranchHistory(branchHistoryPayload!),
      enabled: Boolean(branchHistoryPayload?.branch_id),
      refetchOnWindowFocus: false,
      retry: 1,
   });

   const GetCollaboratorHistory = useQuery<
      DepreciationCollaboratorHistoryResponse,
      ApiErrorResponse
   >({
      queryKey: [
         DEPRECIATION_QUERY_KEY,
         "collaborator-history",
         collaboratorHistoryPayload,
      ],
      queryFn: () =>
         depreciationServices.GetCollaboratorHistory(
            collaboratorHistoryPayload!,
         ),
      enabled: Boolean(
         collaboratorHistoryPayload?.collaborator_id ||
            collaboratorHistoryPayload?.identification_number,
      ),
      refetchOnWindowFocus: false,
      retry: 1,
   });


   const UpsertPolicy = useMutation<
      DepreciationPolicyResponse,
      ApiErrorResponse,
      UpsertDepreciationPolicyRequest
   >({
      mutationFn: (payload) => depreciationServices.UpsertPolicy(payload),
      onSuccess: invalidateDepreciation,
   });

   const OpenPeriod = useMutation<
      DepreciationPeriodResponse,
      ApiErrorResponse,
      OpenDepreciationPeriodRequest
   >({
      mutationFn: (payload) => depreciationServices.OpenPeriod(payload),
      onSuccess: invalidateDepreciation,
   });

   const GeneratePayments = useMutation<
      GenerateDepreciationPaymentsResponse,
      ApiErrorResponse,
      DepreciationPeriodActionRequest
   >({
      mutationFn: (payload) => depreciationServices.GeneratePayments(payload),
      onSuccess: invalidateDepreciation,
   });

   const ApprovePayments = useMutation<
      DepreciationPaymentsBatchActionResponse,
      ApiErrorResponse,
      DepreciationPaymentsBatchActionRequest
   >({
      mutationFn: (payload) => depreciationServices.ApprovePayments(payload),
      onSuccess: invalidateDepreciation,
   });

   const ClosePeriod = useMutation<
      DepreciationPeriodResponse,
      ApiErrorResponse,
      DepreciationPeriodActionRequest
   >({
      mutationFn: (payload) => depreciationServices.ClosePeriod(payload),
      onSuccess: invalidateDepreciation,
   });

   const ConfirmPayments = useMutation<
      DepreciationPaymentsBatchActionResponse,
      ApiErrorResponse,
      DepreciationPaymentsBatchActionRequest
   >({
      mutationFn: (payload) => depreciationServices.ConfirmPayments(payload),
      onSuccess: invalidateDepreciation,
   });

   return {
      GetBranchPolicies,
      GetBranchPeriods,
      GetPreliminaryReport,
      GetBranchHistory,
      GetCollaboratorHistory,
      UpsertPolicy,
      OpenPeriod,
      GeneratePayments,
      ApprovePayments,
      ClosePeriod,
      ConfirmPayments,
   };
};
