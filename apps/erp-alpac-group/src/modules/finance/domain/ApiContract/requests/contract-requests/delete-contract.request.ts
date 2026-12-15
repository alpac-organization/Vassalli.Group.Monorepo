import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface DeleteContractRequest extends BaseRequest {
  contract_id: string;
}
