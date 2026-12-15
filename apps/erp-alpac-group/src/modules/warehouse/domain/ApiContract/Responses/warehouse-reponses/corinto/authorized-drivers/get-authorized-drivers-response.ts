export type AuthorizedDriverDtoStatus = "active" | "blocked";

/**
 * Conductor autorizado tal como lo expone el API de almacén.
 *
 * Nota: el backend aún no publica este endpoint; este contrato es la propuesta
 * que consume el frontend y debe alinearse cuando se implemente.
 */
export interface AuthorizedDriverDto {
  authorized_driver_id?: string;
  id?: string;
  client_name: string;
  driver_name: string;
  id_number: string;
  phone: string;
  license_expiration: string;
  truck_plate: string;
  trailer_plate: string;
  truck_description: string;
  container_seal?: string;
  entry_reason: string;
  order_reference: string;
  pass_type: string;
  pass_expiration: string;
  status: AuthorizedDriverDtoStatus;
}

export interface GetAuthorizedDriversResponse {
  total_records?: number;
  page_number?: number;
  page_size?: number;
  file_name?: string;
  imported_at?: string;
  records: AuthorizedDriverDto[];
}
