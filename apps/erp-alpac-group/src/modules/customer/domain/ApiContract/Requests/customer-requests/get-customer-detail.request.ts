import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface GetCustomerDetailRequest extends BaseRequest {
  customer_id: string;
}
