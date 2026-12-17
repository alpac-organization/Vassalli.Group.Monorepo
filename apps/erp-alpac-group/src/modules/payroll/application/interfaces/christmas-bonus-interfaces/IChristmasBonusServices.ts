import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";
import type { ApproveAdvanceRequest, GetAdvanceDetailsRequest } from "@app/modules/payroll/domain/ApiContract/Requests/christmas-bonus-requests/advance-action.request";
import type { CalculateAnnualSettlementRequest } from "@app/modules/payroll/domain/ApiContract/Requests/christmas-bonus-requests/calculate-annual-settlement.request";
import type { CancelAdvanceRequest } from "@app/modules/payroll/domain/ApiContract/Requests/christmas-bonus-requests/cancel-advance.request";
import type { GetAdvancePreviewRequest } from "@app/modules/payroll/domain/ApiContract/Requests/christmas-bonus-requests/get-advance-preview.request";
import type { GetAdvancesRequest } from "@app/modules/payroll/domain/ApiContract/Requests/christmas-bonus-requests/get-advances.request";
import type { GetSettlementDetailsRequest } from "@app/modules/payroll/domain/ApiContract/Requests/christmas-bonus-requests/get-settlement-details.request";
import type { GetSettlementsRequest } from "@app/modules/payroll/domain/ApiContract/Requests/christmas-bonus-requests/get-settlements.request";
import type { PayAdvanceRequest } from "@app/modules/payroll/domain/ApiContract/Requests/christmas-bonus-requests/pay-advance.request";
import type { PaySettlementBatchRequest } from "@app/modules/payroll/domain/ApiContract/Requests/christmas-bonus-requests/pay-settlement-batch.request";
import type { PaySettlementRequest } from "@app/modules/payroll/domain/ApiContract/Requests/christmas-bonus-requests/pay-settlement.request";
import type { RequestAdvanceRequest } from "@app/modules/payroll/domain/ApiContract/Requests/christmas-bonus-requests/request-advance.request";
import type {
  ChristmasBonusAdvanceDto,
  ChristmasBonusAdvancePreviewDto,
  GetAdvancesResponse,
} from "@app/modules/payroll/domain/ApiContract/Responses/christmas-bonus-responses/christmas-bonus-advance.response";
import type {
  ChristmasBonusAnnualBatchResultDto,
  ChristmasBonusCycleDto,
  ChristmasBonusPayBatchResultDto,
  ChristmasBonusSettlementDto,
  GetSettlementsResponse,
} from "@app/modules/payroll/domain/ApiContract/Responses/christmas-bonus-responses/christmas-bonus-settlement.response";

/**
 * Contrato del servicio de aguinaldo.
 * Base: `/companies/{company_id}/modules/{module_code}/christmas-bonus`
 */
export interface IChristmasBonusServices {
  // Vista previa de un adelanto.
  getAdvancePreview(payload: GetAdvancePreviewRequest): Promise<ChristmasBonusAdvancePreviewDto>;

  requestAdvance(payload: RequestAdvanceRequest): Promise<ChristmasBonusAdvanceDto>;

  approveAdvance(payload: ApproveAdvanceRequest): Promise<ChristmasBonusAdvanceDto>;

  payAdvance(payload: PayAdvanceRequest): Promise<ChristmasBonusAdvanceDto>;

  cancelAdvance(payload: CancelAdvanceRequest): Promise<ChristmasBonusAdvanceDto>;

  getAdvances(payload: GetAdvancesRequest): Promise<GetAdvancesResponse>;

  getAdvanceDetails(payload: GetAdvanceDetailsRequest): Promise<ChristmasBonusAdvanceDto>;

  calculateAnnualSettlement(payload: CalculateAnnualSettlementRequest): Promise<ChristmasBonusAnnualBatchResultDto>;

  paySettlement(payload: PaySettlementRequest): Promise<ChristmasBonusSettlementDto>;

  paySettlementBatch(payload: PaySettlementBatchRequest): Promise<ChristmasBonusPayBatchResultDto>;

  getSettlements(payload: GetSettlementsRequest): Promise<GetSettlementsResponse>;

  getSettlementDetails(payload: GetSettlementDetailsRequest): Promise<ChristmasBonusSettlementDto>;

  getCycles(payload: BaseRequest): Promise<ChristmasBonusCycleDto[]>;
}
