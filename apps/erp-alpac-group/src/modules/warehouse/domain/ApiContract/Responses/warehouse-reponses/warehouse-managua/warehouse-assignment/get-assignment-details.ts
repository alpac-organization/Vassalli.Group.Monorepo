import type { AssignmentOperationalStatus } from "@app/modules/warehouse/domain/ApiContract/Requests/warehouse-requests/warehouse-managua/warehouse-assignment/assignment-enums";
import type { AssignmentOperationalDto } from "./get-assignments";

export interface WarehouseInformationDto {
  warehouse_id: string;
  code: string;
  warehouse_type: number | string;
}

export interface AssignmentConsigneeDto {
  operational_order_consignee_id: string;
  customer_id?: string | null;
  customer_legal_name?: string | null;
  customer_trade_name?: string | null;
  customer_code?: string | null;
  customer_type?: number | string | null;
}

export interface AssignmentEquipmentDto {
  equipment_id: string;
  equipment_type_id: string;
  equipment_type_code?: string | null;
  equipment_type_name?: string | null;
  code?: string | null;
  brand?: string | null;
  model?: string | null;
  serial_number?: string | null;
  license_plate?: string | null;
  year?: number;
  tank_capacity_liters?: number | null;
  status?: number | string;
  fuel_types?: (number | string)[];
}

export interface AssignmentCollaboratorDto {
  assignment_collaborator_id: string;
  collaborator_id: string;
  collaborator_code?: string | null;
  full_name?: string | null;
  identification_number?: string | null;
  role: number | string;
}

export interface AssignmentCodeDto {
  code_id: string;
  code_type: number | string;
  image_url: string;
  code_generated: string;
}

export interface AssignmentPositionInformationDto {
  position_code?: string | null;
  row?: number;
  column?: number;
  level?: number;
  status?: number | string;
}

export interface AssignmentStockPlacementsInformationDto {
  section_information?: {
    code?: string | null;
    is_active?: boolean;
    section_type?: number | string;
    section_storage_type?: number | string;
  } | null;
  lot_position_information?: AssignmentPositionInformationDto | null;
  rack_position_information?: AssignmentPositionInformationDto | null;
}

export interface AssignmentMerchandiseDetailsDto {
  assignment_merchandise_id: string;
  status: AssignmentOperationalStatus | number | string;
  merchandise_id?: string | null;
  merchandise_name?: string | null;
  category?: number | string | null;
  merchandise_presentation_id?: string | null;
  merchandise_presentation_name?: string | null;
  merchandise_description?: string | null;
  quantity?: number | null;
  weight?: number | null;
  package_count?: number | null;
  merchandise_type?: number | string | null;
  observations?: string | null;
  has_outsourced_crew: boolean;
  has_outsourced_machinery: boolean;
  warehouse?: WarehouseInformationDto | null;
  equipment?: AssignmentEquipmentDto | null;
  collaborators: AssignmentCollaboratorDto[];
  stock_placements: AssignmentStockPlacementsInformationDto[];
  codes: AssignmentCodeDto[];
  additional_data_assignment_merchandise?: string | null;
}

export interface ReceptionAssignmentShortcutDto {
  assignment_id: string;
  operational_order_id: string;
  reception_code?: string | null;
  po_code?: string | null;
  customer_name?: string | null;
  status: AssignmentOperationalStatus | number | string;
}

export interface AssignmentOperationalDetailsDto
  extends AssignmentOperationalDto {
  is_alerted: boolean;
  observations?: string | null;
  additional_data_assignment_operational?: string | null;
  consignee?: AssignmentConsigneeDto | null;
  merchandises: AssignmentMerchandiseDetailsDto[];
  other_reception_assignments?: ReceptionAssignmentShortcutDto[];
}

export type GetAssignmentDetailsResponse = AssignmentOperationalDetailsDto;
