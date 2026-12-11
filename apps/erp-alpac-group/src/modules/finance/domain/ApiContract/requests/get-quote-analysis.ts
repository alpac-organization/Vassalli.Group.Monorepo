import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";
import type { accountingReviewStatusType } from "@app/modules/finance/domain/enum/analysis-quotation/accounting-review-status";
import type { PriorityLevelType } from "@app/modules/purchasing/domain/enums/purchase-request-priority-level.enum";
import type { PurchaseRequestType } from "@app/modules/purchasing/domain/enums/purchase-request.enum";

export interface GetQuotesAnalysisRequest extends BaseRequest {
  page_number?: number;
  page_size?: number;
  area_id?: string;
  branch_id?: string;
  status?: accountingReviewStatusType;
  code?: string;
  priority_level?: PriorityLevelType;
  request_type?: PurchaseRequestType;
}
