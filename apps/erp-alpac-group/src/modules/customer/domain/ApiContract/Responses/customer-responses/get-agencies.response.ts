import type { PaginateBaseResponse } from "@app/shared/interfaces/paginate-base/paginate-base-response";

export interface AgencyDto {
  agency_id: string;
  name: string;
}

export type GetAgenciesResponse = PaginateBaseResponse<AgencyDto>;
