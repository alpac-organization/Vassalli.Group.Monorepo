import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";
import type { PaginateBaseResponse } from "@app/shared/interfaces/paginate-base/paginate-base-response";

export interface GetAgenciesRequest extends BaseRequest {
	page_number?: number;
	page_size?: number;
}

export interface RegisterAgencyRequest extends BaseRequest {
	name: string;
}

export interface AgencyDto {
	agency_id: string;
	name: string;
}

export type PagedAgenciesResponse = PaginateBaseResponse<AgencyDto>;