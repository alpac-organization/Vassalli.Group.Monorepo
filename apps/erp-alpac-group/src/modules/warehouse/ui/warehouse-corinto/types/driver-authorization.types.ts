export type DriverAuthorizationStatus = "activo" | "bloqueado";

export interface DriverAuthorizationRecord {
  id: string;
  row_number: number;
  client_name: string;
  driver_name: string;
  id_number: string;
  phone: string;
  license_expiration: string;
  truck_plate: string;
  trailer_plate: string;
  truck_description: string;
  container_seal: string;
  entry_reason: string;
  order_reference: string;
  pass_type: string;
  pass_expiration: string;
  status: DriverAuthorizationStatus;
}

export interface DriverAuthorizationIssue {
  row_number: number;
  driver_name: string;
  id_number: string;
  reason: string;
}

export interface DriverAuthorizationParseResult {
  sheet_name: string;
  total_rows: number;
  records: DriverAuthorizationRecord[];
  errors: DriverAuthorizationIssue[];
  warnings: DriverAuthorizationIssue[];
}

export interface DriverAuthorizationContractContext {
  contract_id: string;
  contract_number: string;
  client_name: string;
  warehouse_name: string;
  product_label: string;
  tons_to_receive: number | null;
}

export interface DriverAuthorizationList {
  file_name: string;
  imported_at: string;
  records: DriverAuthorizationRecord[];
  contract_context?: DriverAuthorizationContractContext | null;
}
