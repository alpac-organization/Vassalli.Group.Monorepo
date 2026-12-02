import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface CalculateAnnualSettlementRequest extends BaseRequest {
  end_year?: number;
  cutoff_date?: null;
  branch_id?: string | null;
  collaborator_id?: string | null;
}
