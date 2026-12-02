import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface GetAdvancePreviewRequest extends BaseRequest {
  collaborator_id: string;
  cutoff_date?: string;
}
