import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";
import type { DepreciationPaymentStatusEnum } from "@app/modules/payroll/domain/enums/depreciation-enums/depreciation.enum";

export interface GetDepreciationCollaboratorHistoryRequest extends BaseRequest {
   collaborator_id?: string;
   identification_number?: string;
   year?: number;
   payment_status?: DepreciationPaymentStatusEnum;
}
