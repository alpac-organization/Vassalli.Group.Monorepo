import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface DownloadIndemnificationPdfRequest extends BaseRequest {
  branch_id?: string;
  payroll_id?: string;
  identification_number?: string;
  area_id?: string;
}

export interface DownloadPurisimaPdfRequest extends BaseRequest {
  branch_id?: string;
  payroll_id: string;
  identification_number?: string;
  area_id?: string;
}

export interface DownloadIrRetentionCertificatePdfRequest extends BaseRequest {
  branch_id?: string;
  collaborator_id: string;
  fiscal_year: number;
}

export interface DownloadTravelExpensesTimelinePdfRequest extends BaseRequest {
  branch_id?: string;
  start_date: string;
  end_date: string;
  identification_number?: string;
  area_id?: string;
}

export interface DownloadGarnishmentPdfRequest extends BaseRequest {
  branch_id?: string;
  payroll_id: string;
  identification_number?: string;
  area_id?: string;
}
