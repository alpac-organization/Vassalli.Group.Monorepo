import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";
import type { PaginateBaseRequest } from "@app/shared/interfaces/paginate-base/paginate-base-request";

export type DepreciationPolicyStatusFilter = "active" | "scheduled" | "ended";

export interface GetBranchDepreciationPoliciesRequest
  extends BaseRequest,
    Partial<PaginateBaseRequest> {
  branch_id: string;
  status?: DepreciationPolicyStatusFilter;
}
