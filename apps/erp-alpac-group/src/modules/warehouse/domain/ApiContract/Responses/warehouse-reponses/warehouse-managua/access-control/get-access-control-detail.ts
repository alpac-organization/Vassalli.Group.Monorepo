import type { DocumentType } from "@app/core/enums/document.enum";

export interface CustomBranchesInformation {
  code: string;
  customs_branch_name: string;
  custom_branch_id?: string;
  custom_branch_code?: string;
}

export interface ReceptionTransportEntranceDto {
  driver_name: string;
  driver_license: string;
  transport_company: string | null;
  vehicle_plate_number: string;
  vehicle_chassis_number: string | null;
  container_plate_number: string | null;
  container_chassis_number: string | null;
  transport_unit: string | number;
  vehicle_exit: string | null;
  container_exit: string | null;
}

export interface AdditionalDataEvidenceUrl {
  image_id?: string;
  document_id?: string;
  image_url?: string;
  document_url?: string;
}

export interface AdditionalDataDocumentNumber {
  document_id?: string;
  operational_order_id?: string;
  document_numbers: string;
  document_type: number | string;
}

export interface AdditionalReceptionEntranceData {
  evidence_urls?: AdditionalDataEvidenceUrl[];
  document_numbers?: AdditionalDataDocumentNumber[];
}

export interface ReceptionEntranceDetail {
  reception_entrance_id?: string | null;
  reception_code?: string | null;
  vehicle_plate_number?: string | null;
  seal_number?: string | null;
  container_number?: string | null;
  country_of_origin?: string | null;
  document_type?: DocumentType | number | string | null;
  created_at?: string | null;
  vehicle_exit?: string | null;
  container_exit?: string | null;
  additional_data?: AdditionalReceptionEntranceData | string | null;
  custom_branches_information?: CustomBranchesInformation | null;
  reception_transport_entrance_information?: ReceptionTransportEntranceDto | null;
}
