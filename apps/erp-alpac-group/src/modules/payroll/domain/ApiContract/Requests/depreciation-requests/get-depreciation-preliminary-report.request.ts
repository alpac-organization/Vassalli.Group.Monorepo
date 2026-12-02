import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";
import type { PaginateBaseRequest } from "@app/shared/interfaces/paginate-base/paginate-base-request";

export interface GetDepreciationPreliminaryReportRequest
  extends BaseRequest,
    Partial<PaginateBaseRequest> {
  branch_id?: string;
  period_id?: string;
}
