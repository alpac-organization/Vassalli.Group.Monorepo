import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";
import type { CustomerType, IdentificationType } from "@app/modules/customer/domain/ApiContract/Responses/customer-responses/get-customer.response";

export interface RegisterCustomerRequest extends BaseRequest {
  legal_name: string;
  identification_number?: string | null;
  phone?: string | null;
  address?: string | null;
  customer_type: CustomerType;
  identification_type?: IdentificationType | null;
  consignee_id?: string | null;
  credit_days: number;
  grace_days: number;
}
