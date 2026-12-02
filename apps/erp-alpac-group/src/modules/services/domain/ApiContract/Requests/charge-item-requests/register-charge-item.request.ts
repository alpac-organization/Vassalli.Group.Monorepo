import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface RegisterChargeItemRequest extends BaseRequest {
  services_category_id: string;
  code: string;
  name: string;
  description?: string | null;
}
