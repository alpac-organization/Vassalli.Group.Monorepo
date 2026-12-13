import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export type PurchaseOrderDocumentType =
  | "PurchaseOrder"
  | "TransferRequest"
  | "CheckRequest";

export interface PurchaseOrderDocumentRequest extends BaseRequest {
  purchase_order_id: string;
  document_type: PurchaseOrderDocumentType;
}
