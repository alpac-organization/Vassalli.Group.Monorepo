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

export interface IDepreciationServices {
   UpsertPolicy(
      payload: UpsertDepreciationPolicyRequest,
   ): Promise<DepreciationPolicyResponse>;

   GetBranchPolicies(
      payload: GetBranchDepreciationPoliciesRequest,
   ): Promise<GetBranchDepreciationPoliciesResponse>;

   OpenPeriod(
      payload: OpenDepreciationPeriodRequest,
   ): Promise<DepreciationPeriodResponse>;

   GetBranchPeriods(
      payload: GetBranchDepreciationPeriodsRequest,
   ): Promise<GetBranchDepreciationPeriodsResponse>;

   GeneratePayments(
      payload: DepreciationPeriodActionRequest,
   ): Promise<GenerateDepreciationPaymentsResponse>;

   ApprovePayments(
      payload: DepreciationPaymentsBatchActionRequest,
   ): Promise<DepreciationPaymentsBatchActionResponse>;

   ClosePeriod(
      payload: DepreciationPeriodActionRequest,
   ): Promise<DepreciationPeriodResponse>;

   ConfirmPayments(
      payload: DepreciationPaymentsBatchActionRequest,
   ): Promise<DepreciationPaymentsBatchActionResponse>;

   GetPreliminaryReport(
      payload: GetDepreciationPreliminaryReportRequest,
   ): Promise<DepreciationPreliminaryReportResponse>;

   GetBranchHistory(
      payload: GetDepreciationBranchHistoryRequest,
   ): Promise<DepreciationBranchHistoryResponse>;

   GetCollaboratorHistory(
      payload: GetDepreciationCollaboratorHistoryRequest,
   ): Promise<DepreciationCollaboratorHistoryResponse>;
}
