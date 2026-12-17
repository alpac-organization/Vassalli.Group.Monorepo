import type { IHttpHandler } from "@app/core/ports";
import type { IChristmasBonusServices } from "@app/modules/payroll/application/interfaces/christmas-bonus-interfaces/IChristmasBonusServices";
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
import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";
import { cleanParams } from "@app/shared/utils/object.utils";

export class ChristmasBonusServices implements IChristmasBonusServices {
  private readonly httpHandler: IHttpHandler;

  constructor(httpHandler: IHttpHandler) {
    this.httpHandler = httpHandler;
  }

  private getBaseUrl(companyId: string, moduleCode: string): string {
    return `/companies/${companyId}/modules/${moduleCode}/christmas-bonus`;
  }


  async getAdvancePreview(
    payload: GetAdvancePreviewRequest,
  ): Promise<ChristmasBonusAdvancePreviewDto> {
    const { company_id, module_code, ...rest } = payload;
    const url = `${this.getBaseUrl(company_id, module_code)}/advances/preview`;
    return await this.httpHandler.get<ChristmasBonusAdvancePreviewDto>(url, {
      params: cleanParams(rest),
    });
  }

  async requestAdvance(
    payload: RequestAdvanceRequest,
  ): Promise<ChristmasBonusAdvanceDto> {
    const { company_id, module_code, ...body } = payload;
    const url = `${this.getBaseUrl(company_id, module_code)}/advances`;
    return await this.httpHandler.post<ChristmasBonusAdvanceDto>(url, body);
  }

  async approveAdvance(
    payload: ApproveAdvanceRequest,
  ): Promise<ChristmasBonusAdvanceDto> {
    const { company_id, module_code, advance_id } = payload;
    const url = `${this.getBaseUrl(company_id, module_code)}/advances/${advance_id}/approve`;
    return await this.httpHandler.post<ChristmasBonusAdvanceDto>(url);
  }

  async payAdvance(payload: PayAdvanceRequest): Promise<ChristmasBonusAdvanceDto> {
    const { company_id, module_code, advance_id, ...body } = payload;
    const url = `${this.getBaseUrl(company_id, module_code)}/advances/${advance_id}/pay`;
    return await this.httpHandler.post<ChristmasBonusAdvanceDto>(url, body);
  }

  async cancelAdvance(
    payload: CancelAdvanceRequest,
  ): Promise<ChristmasBonusAdvanceDto> {
    const { company_id, module_code, advance_id, cancellation_reason } = payload;
    const url = `${this.getBaseUrl(company_id, module_code)}/advances/${advance_id}/cancel`;
    return await this.httpHandler.post<ChristmasBonusAdvanceDto>(url, {
      cancellation_reason,
    });
  }

  async getAdvances(payload: GetAdvancesRequest): Promise<GetAdvancesResponse> {
    const { company_id, module_code, ...rest } = payload;
    const url = `${this.getBaseUrl(company_id, module_code)}/advances`;
    return await this.httpHandler.get<GetAdvancesResponse>(url, {
      params: cleanParams(rest),
    });
  }

  async getAdvanceDetails(
    payload: GetAdvanceDetailsRequest,
  ): Promise<ChristmasBonusAdvanceDto> {
    const { company_id, module_code, advance_id } = payload;
    const url = `${this.getBaseUrl(company_id, module_code)}/advances/${advance_id}`;
    return await this.httpHandler.get<ChristmasBonusAdvanceDto>(url);
  }


  async calculateAnnualSettlement(
    payload: CalculateAnnualSettlementRequest,
  ): Promise<ChristmasBonusAnnualBatchResultDto> {
    const { company_id, module_code, branch_id, ...rest } = payload;
    const url = `${this.getBaseUrl(company_id, module_code)}/settlements/annual`;

    return await this.httpHandler.post<ChristmasBonusAnnualBatchResultDto>(
      url,
      { ...rest, cutoff_date: null },
      { params: { branch_id } },
    );
  }

  async paySettlement(
    payload: PaySettlementRequest,
  ): Promise<ChristmasBonusSettlementDto> {
    const { company_id, module_code, settlement_id, ...body } = payload;
    const url = `${this.getBaseUrl(company_id, module_code)}/settlements/${settlement_id}/pay`;
    return await this.httpHandler.post<ChristmasBonusSettlementDto>(url, body);
  }

  async paySettlementBatch(
    payload: PaySettlementBatchRequest,
  ): Promise<ChristmasBonusPayBatchResultDto> {
    const { company_id, module_code, branch_id, ...body } = payload;
    const url = `${this.getBaseUrl(company_id, module_code)}/settlements/pay-batch`;
    return await this.httpHandler.post<ChristmasBonusPayBatchResultDto>(
      url,
      body,
      { params: cleanParams({ branch_id }) },
    );
  }

  async getSettlements(
    payload: GetSettlementsRequest,
  ): Promise<GetSettlementsResponse> {
    const { company_id, module_code, ...rest } = payload;
    const url = `${this.getBaseUrl(company_id, module_code)}/settlements`;
    return await this.httpHandler.get<GetSettlementsResponse>(url, {
      params: cleanParams(rest),
    });
  }

  async getCycles(payload: BaseRequest): Promise<ChristmasBonusCycleDto[]> {
    const { company_id, module_code } = payload;
    const url = `${this.getBaseUrl(company_id, module_code)}/cycles`;
    return await this.httpHandler.get<ChristmasBonusCycleDto[]>(url);
  }

  async getSettlementDetails(
    payload: GetSettlementDetailsRequest,
  ): Promise<ChristmasBonusSettlementDto> {
    const { company_id, module_code, settlement_id } = payload;
    const url = `${this.getBaseUrl(company_id, module_code)}/settlements/${settlement_id}`;
    return await this.httpHandler.get<ChristmasBonusSettlementDto>(url);
  }
}
