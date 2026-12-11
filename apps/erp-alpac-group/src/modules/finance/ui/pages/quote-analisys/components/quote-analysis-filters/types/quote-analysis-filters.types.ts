import type { accountingReviewStatusType } from "@app/modules/finance/domain/enum/analysis-quotation/accounting-review-status";
import type { PriorityLevelType } from "@app/modules/purchasing/domain/enums/purchase-request-priority-level.enum";
import type { PurchaseRequestType } from "@app/modules/purchasing/domain/enums/purchase-request.enum";

export type QuoteAnalysisFiltersValues = {
  code: string;
  status: accountingReviewStatusType | "";
  priority_level: PriorityLevelType | "";
  request_type: PurchaseRequestType | "";
  area_id: string;
  branch_id: string;
};

export type QuoteAnalysisFiltersProps = {
  onApply: (filters: QuoteAnalysisFiltersValues) => void;
  onClear: () => void;
};
