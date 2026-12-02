import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface UpsertDepreciationPolicyRequest extends BaseRequest {
   branch_id: string;
   deduct_non_working_days: boolean;
   effective_from: string;
   effective_to?: string | null;
}
