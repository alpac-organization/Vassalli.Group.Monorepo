import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";
import type { DepreciationPeriodStatusEnum } from "@app/modules/payroll/domain/enums/depreciation-enums/depreciation.enum";

export interface GetBranchDepreciationPeriodsRequest extends BaseRequest {
   branch_id: string;
   year?: number;
   status?: DepreciationPeriodStatusEnum;
}
