import { cleanParams } from "@app/shared/utils/object.utils";
import type { IHttpHandler } from "@app/core/ports";
import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";
import type { IDepreciationServices } from "@app/modules/payroll/application/interfaces/depreciation-interfaces/IDepreciationServices";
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

export class DepreciationServices implements IDepreciationServices {
   private readonly httpHandler: IHttpHandler;

   constructor(httpHandler: IHttpHandler) {
      this.httpHandler = httpHandler;
   }

   private baseUrl({ company_id, module_code }: BaseRequest): string {
      return `/companies/${company_id}/modules/${module_code}/depreciations`;
   }

   public async UpsertPolicy(
      payload: UpsertDepreciationPolicyRequest,
   ): Promise<DepreciationPolicyResponse> {
      const { company_id, module_code, ...body } = payload;

      return this.httpHandler.post<DepreciationPolicyResponse>(
         `${this.baseUrl({ company_id, module_code })}/policies`,
         body,
      );
   }

   public async GetBranchPolicies(
      payload: GetBranchDepreciationPoliciesRequest,
   ): Promise<GetBranchDepreciationPoliciesResponse> {
      const { company_id, module_code, branch_id, ...filters } = payload;

      return this.httpHandler.get<GetBranchDepreciationPoliciesResponse>(
         `${this.baseUrl({ company_id, module_code })}/branches/${branch_id}/policies`,
         { params: cleanParams(filters) },
      );
   }

   public async OpenPeriod(
      payload: OpenDepreciationPeriodRequest,
   ): Promise<DepreciationPeriodResponse> {
      const { company_id, module_code, ...body } = payload;

      return this.httpHandler.post<DepreciationPeriodResponse>(
         `${this.baseUrl({ company_id, module_code })}/periods/open`,
         body,
      );
   }

   public async GetBranchPeriods(
      payload: GetBranchDepreciationPeriodsRequest,
   ): Promise<GetBranchDepreciationPeriodsResponse> {
      const { company_id, module_code, branch_id, ...filters } = payload;

      return this.httpHandler.get<GetBranchDepreciationPeriodsResponse>(
         `${this.baseUrl({ company_id, module_code })}/branches/${branch_id}/periods`,
         { params: cleanParams(filters) },
      );
   }

   public async GeneratePayments(
      payload: DepreciationPeriodActionRequest,
   ): Promise<GenerateDepreciationPaymentsResponse> {
      return this.httpHandler.post<GenerateDepreciationPaymentsResponse>(
         `${this.baseUrl(payload)}/periods/${payload.period_id}/generate`,
      );
   }

   public async ApprovePayments(
      payload: DepreciationPaymentsBatchActionRequest,
   ): Promise<DepreciationPaymentsBatchActionResponse> {
      const { company_id, module_code, period_id, ...body } = payload;

      return this.httpHandler.post<DepreciationPaymentsBatchActionResponse>(
         `${this.baseUrl({ company_id, module_code })}/periods/${period_id}/approve`,
         body,
      );
   }

   public async ClosePeriod(
      payload: DepreciationPeriodActionRequest,
   ): Promise<DepreciationPeriodResponse> {
      return this.httpHandler.post<DepreciationPeriodResponse>(
         `${this.baseUrl(payload)}/periods/${payload.period_id}/close`,
      );
   }

   public async ConfirmPayments(
      payload: DepreciationPaymentsBatchActionRequest,
   ): Promise<DepreciationPaymentsBatchActionResponse> {
      const { company_id, module_code, period_id, ...body } = payload;

      return this.httpHandler.post<DepreciationPaymentsBatchActionResponse>(
         `${this.baseUrl({ company_id, module_code })}/periods/${period_id}/confirm-payments`,
         body,
      );
   }

   public async GetPreliminaryReport(
      payload: GetDepreciationPreliminaryReportRequest,
   ): Promise<DepreciationPreliminaryReportResponse> {
      const { company_id, module_code, ...filters } = payload;

      return this.httpHandler.get<DepreciationPreliminaryReportResponse>(
         `${this.baseUrl({ company_id, module_code })}/reports/preliminary`,
         { params: cleanParams(filters) },
      );
   }

   public async GetBranchHistory(
      payload: GetDepreciationBranchHistoryRequest,
   ): Promise<DepreciationBranchHistoryResponse> {
      const { company_id, module_code, ...filters } = payload;

      return this.httpHandler.get<DepreciationBranchHistoryResponse>(
         `${this.baseUrl({ company_id, module_code })}/reports/branch-history`,
         { params: cleanParams(filters) },
      );
   }

   public async GetCollaboratorHistory(
      payload: GetDepreciationCollaboratorHistoryRequest,
   ): Promise<DepreciationCollaboratorHistoryResponse> {
      const { company_id, module_code, ...filters } = payload;

      return this.httpHandler.get<DepreciationCollaboratorHistoryResponse>(
         `${this.baseUrl({ company_id, module_code })}/reports/collaborator-history`,
         { params: cleanParams(filters) },
      );
   }
}
