import type { PurchaseOrderTemplateDto } from "@app/modules/purchasing/domain/ApiContract/Responses/purchase/get-purchase-order-report-response";
import type { TransferRequestReportDto } from "@app/modules/purchasing/domain/ApiContract/Responses/purchase/get-transfer-request-report-response";

export type PurchaseOrderDocumentResponse =
  | PurchaseOrderTemplateDto
  | TransferRequestReportDto;