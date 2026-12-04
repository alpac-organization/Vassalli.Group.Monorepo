import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface RegisterAgencyRequest extends BaseRequest {
  name: string;
}
