import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";
import type { CurrencyCode } from "@app/core/enums/currency.enum";

export interface RequestAdvanceRequest extends BaseRequest {
  collaborator_id: string;
  amount: number;
  currency?: CurrencyCode;
  cutoff_date?: string;
}
