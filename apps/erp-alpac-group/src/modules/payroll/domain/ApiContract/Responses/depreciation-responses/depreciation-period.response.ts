import type { PaginateBaseResponse } from "@app/shared/interfaces/paginate-base/paginate-base-response";
import type { DepreciationPeriodStatusEnum } from "@app/modules/payroll/domain/enums/depreciation-enums/depreciation.enum";

export interface DepreciationPeriodResponse {
   depreciation_period_id: string;
   branch_id: string;
   branch_name: string;
   year: number;
   month: number;
   start_date: string;
   end_date: string;
   status: DepreciationPeriodStatusEnum;
   closed_by_id: string | null;
   closed_by_name: string | null;
   total_payments_count: number;
   pending_payments_count: number;
   approved_payments_count: number;
   paid_payments_count: number;
   total_net_amount: number;
   created_at: string;
}

export type GetBranchDepreciationPeriodsResponse =
   PaginateBaseResponse<DepreciationPeriodResponse>;
