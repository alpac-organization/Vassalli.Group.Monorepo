import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface GetDepreciationPreliminaryReportRequest extends BaseRequest {
   branch_id?: string;
   period_id?: string;
}
