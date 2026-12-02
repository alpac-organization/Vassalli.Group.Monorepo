import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";
import type { PaginateBaseRequest } from "@app/shared/interfaces/paginate-base/paginate-base-request";
import type { DepreciationPeriodStatusEnum } from "@app/modules/payroll/domain/enums/depreciation-enums/depreciation.enum";

export interface GetBranchDepreciationPeriodsRequest
  extends BaseRequest,
    Partial<PaginateBaseRequest> {
  branch_id: string;
  year?: number;
  status?: DepreciationPeriodStatusEnum;
}
