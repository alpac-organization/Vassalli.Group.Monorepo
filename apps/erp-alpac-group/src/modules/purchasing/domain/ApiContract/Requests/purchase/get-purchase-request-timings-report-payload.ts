import type { PurchaseRequestStatusType } from "@app/modules/purchasing/domain/enums/purchase-request-status.enum";

export interface GetPurchaseRequestTimingsReportPdfPayload {
  company_id: string;
  module_code: string;
  from?: string;
  to?: string;
  status?: PurchaseRequestStatusType;
  code?: string;
}
