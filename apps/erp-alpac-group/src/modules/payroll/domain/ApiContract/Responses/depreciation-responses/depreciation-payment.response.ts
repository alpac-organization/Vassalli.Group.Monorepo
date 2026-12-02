import type { CurrencyCode } from "@app/core/enums/currency.enum";
import type {
   DepreciationCalculationTypeEnum,
   DepreciationPaymentStatusEnum,
   DepreciationPeriodStatusEnum,
} from "@app/modules/payroll/domain/enums/depreciation-enums/depreciation.enum";

export interface DepreciationPaymentResponse {
   depreciation_payment_id: string | null;
   depreciation_period_id: string;
   year: number;
   month: number;
   period_status: DepreciationPeriodStatusEnum;
   collaborator_id: string;
   collaborator_period_id: string;
   collaborator_code: string;
   identification_number: string;
   collaborator_full_name: string;
   assigned_depreciation_id: string;
   depreciation_policy_id: string;
   monthly_amount_snapshot: number;
   gross_amount: number;
   calculation_type_snapshot: DepreciationCalculationTypeEnum;
   currency: CurrencyCode;
   exchange_rate: number | null;
   base_days: number;
   eligible_days: number;
   deducted_days: number;
   deduction_amount: number;
   net_amount: number;
   status: DepreciationPaymentStatusEnum;
   approved_by_id: string | null;
   approved_by_name: string | null;
   paid_by_id: string | null;
   paid_by_name: string | null;
   is_outdated: boolean;
}
