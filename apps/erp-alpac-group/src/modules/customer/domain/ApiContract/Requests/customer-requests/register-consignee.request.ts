import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface RegisterConsigneeRequest extends BaseRequest {
  name: string;
}
