import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";
import type {
   DepreciationPaymentStatusEnum,
   DepreciationPeriodStatusEnum,
} from "@app/modules/payroll/domain/enums/depreciation-enums/depreciation.enum";

export interface GetDepreciationBranchHistoryRequest extends BaseRequest {
   branch_id: string;
   year?: number;
   month?: number;
   period_status?: DepreciationPeriodStatusEnum;
   payment_status?: DepreciationPaymentStatusEnum;
}
