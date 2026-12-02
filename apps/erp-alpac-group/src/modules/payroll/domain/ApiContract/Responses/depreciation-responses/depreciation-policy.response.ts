import type { PaginateBaseResponse } from "@app/shared/interfaces/paginate-base/paginate-base-response";

export interface DepreciationPolicyResponse {
   depreciation_policy_id: string;
   branch_id: string;
   branch_name: string;
   effective_from: string;
   effective_to: string | null;
   is_active: boolean;
   deduct_non_working_days: boolean;
   created_at: string;
}

export type GetBranchDepreciationPoliciesResponse =
   PaginateBaseResponse<DepreciationPolicyResponse>;
