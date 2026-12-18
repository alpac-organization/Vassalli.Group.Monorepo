import { warehouseHttpHandler } from "@app/core/adapters/axiosAdapter";
import { cleanParams } from "@app/shared/utils/object.utils";
import type { IHttpHandler } from "@app/core/ports";
import type {
	GetAgenciesRequest,
	PagedAgenciesResponse,
	RegisterAgencyRequest,
	AgencyDto,
} from "./agency.types";

export class AgencyService {
	private readonly httpHandler: IHttpHandler;

	constructor(httpHandler: IHttpHandler) {
		this.httpHandler = httpHandler;
	}

	async getAgencies(payload: GetAgenciesRequest): Promise<PagedAgenciesResponse> {
		const { company_id, module_code, ...rest } = payload;
		return this.httpHandler.get<PagedAgenciesResponse>(
			`/companies/${company_id}/modules/${module_code}/agencies`,
			{ params: cleanParams(rest) },
		);
	}

	async registerAgency(payload: RegisterAgencyRequest): Promise<AgencyDto> {
		const { company_id, module_code, ...rest } = payload;
		return this.httpHandler.post<AgencyDto>(
			`/companies/${company_id}/modules/${module_code}/agencies`,
			rest,
		);
	}
}

export const agencyService = new AgencyService(warehouseHttpHandler);