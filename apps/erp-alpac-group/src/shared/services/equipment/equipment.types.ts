import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";
import type { PaginateBaseResponse } from "@app/shared/interfaces/paginate-base/paginate-base-response";

export type FuelTypeValue = "Gasoline" | "Diesel" | "Lpg" | "Electric" | 1 | 2 | 3 | 4 | (string & {});

export interface EquipmentFuelTypeDto {
   fuel_type: FuelTypeValue;
   is_primary: boolean;
}

export interface EquipmentTypeDto {
   equipment_type_id: string;
   code: string;
   name: string;
   requires_plate: boolean;
   tracks_odometer: boolean;
   tracks_hourmeter: boolean;
}

export interface GetEquipmentRequest extends BaseRequest {
   page_number?: number;
   page_size?: number;
   equipment_type_id?: string;
   status?: string;
   fuel_type?: string;
   branch_id?: string;
}

export interface EquipmentDto {
   equipment_id: string;
   equipment_code: string;
   equipment_brand: string;
   equipment_model: string;
   serial_number?: string;
   license_plate?: string | null;
   year?: number;
   equipment_color?: string | null;
   tank_capacity_liters?: number | null;
   status: string;
   equipment_type_id: string;
   equipment_type_code: string;
   equipment_type_name: string;
   requires_plate?: boolean;
   tracks_odometer?: boolean;
   tracks_hourmeter?: boolean;
   fuel_types: EquipmentFuelTypeDto[];
   branch_id?: string;
   branch_code: string;
   branch_name?: string;
   created_by_user_name?: string | null;
   created_at?: string;
   updated_by_user_name?: string | null;
   updated_at?: string | null;
}

export type PagedEquipmentResponse = PaginateBaseResponse<EquipmentDto>;
