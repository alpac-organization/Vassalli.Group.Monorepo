export interface GetAttendanceRecordsRequest {
  companie_id: string;
  start_date: string | null;
  end_date: string | null;
  identification_number?: string;
  full_name?: string;
  page_number?: number;
  page_size?: number;
}
