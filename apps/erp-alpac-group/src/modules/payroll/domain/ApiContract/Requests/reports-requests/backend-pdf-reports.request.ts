import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface DownloadIndemnificationPdfRequest extends BaseRequest {
  payroll_id?: string;
  identification_number?: string;
  area_id?: string;
}

export interface DownloadPurisimaPdfRequest extends BaseRequest {
  payroll_id: string;
  identification_number?: string;
  area_id?: string;
}

export interface DownloadIrRetentionCertificatePdfRequest extends BaseRequest {
  collaborator_id: string;
  fiscal_year: number;
}

export interface DownloadTravelExpensesTimelinePdfRequest extends BaseRequest {
  start_date: string;
  end_date: string;
  identification_number?: string;
  area_id?: string;
}

export interface DownloadGarnishmentPdfRequest extends BaseRequest {
  payroll_id: string;
  identification_number?: string;
  area_id?: string;
}
