import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface GetBranchDepreciationPoliciesRequest extends BaseRequest {
   branch_id: string;
}
