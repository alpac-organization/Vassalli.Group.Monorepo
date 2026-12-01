import type { PaginateBaseResponse } from "@app/shared/interfaces/paginate-base/paginate-base-response";

export interface ConsigneeDto {
  consignee_id: string;
  name: string;
}

export type GetConsigneesResponse = PaginateBaseResponse<ConsigneeDto>;
