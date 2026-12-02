import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";
import type { ChristmasBonusCurrencyEnumMap } from "@app/modules/payroll/domain/enums/christmas-bonus-enums/christmas-bonus-currency.enum";

export interface RequestAdvanceRequest extends BaseRequest {
  collaborator_id: string;
  amount: number;
  currency?: ChristmasBonusCurrencyEnumMap;
  cutoff_date?: string;
}
