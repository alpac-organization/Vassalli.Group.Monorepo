import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface DeleteCustomerRequest extends BaseRequest {
  customer_id: string;
}
