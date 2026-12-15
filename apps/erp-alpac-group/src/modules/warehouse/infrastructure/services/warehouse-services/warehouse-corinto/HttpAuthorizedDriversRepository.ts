import { warehouseHttpHandler } from "@app/core/adapters";
import { cleanParams } from "@app/shared/utils/object.utils";

import type {
  AuthorizedDriversQuery,
  AuthorizedDriversScope,
  IAuthorizedDriversRepository,
  SaveAuthorizedDriversPayload,
} from "@app/modules/warehouse/application/interfaces/warehouse-interfaces/warehouse-corinto/authorized-drivers/IAuthorizedDriversRepository";
import type {
  AuthorizedDriverInput,
  AuthorizedDriverInputStatus,
} from "@app/modules/warehouse/domain/ApiContract/Requests/warehouse-requests/corinto/authorized-drivers/bulk-save-authorized-drivers";
import type {
  AuthorizedDriverDto,
  GetAuthorizedDriversResponse,
} from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/corinto/authorized-drivers/get-authorized-drivers-response";
import type { IHttpHandler } from "@app/core/ports";
import type {
  DriverAuthorizationList,
  DriverAuthorizationRecord,
  DriverAuthorizationStatus,
} from "@app/modules/warehouse/ui/warehouse-corinto/types/driver-authorization.types";

const toAuthorizationStatus = (status: string): DriverAuthorizationStatus =>
  status === "blocked" || status === "bloqueado" ? "bloqueado" : "activo";

const toInputStatus = (
  status: DriverAuthorizationStatus,
): AuthorizedDriverInputStatus =>
  status === "bloqueado" ? "blocked" : "active";

const mapDtoToRecord = (
  dto: AuthorizedDriverDto,
  index: number,
): DriverAuthorizationRecord => ({
  id:
    dto.authorized_driver_id ??
    dto.id ??
    `${dto.id_number}-${index + 1}`.replace(/\s+/g, ""),
  row_number: index + 1,
  client_name: dto.client_name ?? "",
  driver_name: dto.driver_name ?? "",
  id_number: dto.id_number ?? "",
  phone: dto.phone ?? "",
  license_expiration: dto.license_expiration ?? "",
  truck_plate: dto.truck_plate ?? "",
  trailer_plate: dto.trailer_plate ?? "",
  truck_description: dto.truck_description ?? "",
  container_seal: dto.container_seal ?? "",
  entry_reason: dto.entry_reason ?? "",
  order_reference: dto.order_reference ?? "",
  pass_type: dto.pass_type ?? "",
  pass_expiration: dto.pass_expiration ?? "",
  status: toAuthorizationStatus(dto.status),
});

const mapRecordToInput = (
  record: DriverAuthorizationRecord,
): AuthorizedDriverInput => ({
  client_name: record.client_name,
  driver_name: record.driver_name,
  id_number: record.id_number,
  phone: record.phone,
  license_expiration: record.license_expiration,
  truck_plate: record.truck_plate,
  trailer_plate: record.trailer_plate,
  truck_description: record.truck_description,
  container_seal: record.container_seal,
  entry_reason: record.entry_reason,
  order_reference: record.order_reference,
  pass_type: record.pass_type,
  pass_expiration: record.pass_expiration,
  status: toInputStatus(record.status),
});

/**
 * El control de acceso filtra y pagina en memoria, por lo que se solicita una
 * página amplia mientras el backend no exponga paginación real.
 */
const AUTHORIZED_DRIVERS_PAGE_SIZE = 500;

/**
 * Implementación HTTP del repositorio de conductores autorizados.
 *
 * Endpoints propuestos (pendientes en el backend):
 * - GET    companies/{company_id}/modules/{module_code}/authorized-drivers
 * - POST   companies/{company_id}/modules/{module_code}/authorized-drivers/bulk
 * - DELETE companies/{company_id}/modules/{module_code}/authorized-drivers
 */
export class HttpAuthorizedDriversRepository
  implements IAuthorizedDriversRepository
{
  private readonly httpHandler: IHttpHandler;

  constructor(httpHandler: IHttpHandler = warehouseHttpHandler) {
    this.httpHandler = httpHandler;
  }

  public async getList(
    query: AuthorizedDriversQuery,
  ): Promise<DriverAuthorizationList | null> {
    const { company_id, module_code, ...rest } = query;
    const url = `companies/${company_id}/modules/${module_code}/authorized-drivers`;

    const response = await this.httpHandler.get<GetAuthorizedDriversResponse>(
      url,
      {
        params: cleanParams({
          page_number: 1,
          page_size: AUTHORIZED_DRIVERS_PAGE_SIZE,
          ...rest,
        }),
      },
    );

    const records = (response?.records ?? []).map(mapDtoToRecord);

    if (records.length === 0) return null;

    return {
      file_name: response?.file_name ?? "",
      imported_at: response?.imported_at ?? "",
      records,
    };
  }

  public async saveList(
    payload: SaveAuthorizedDriversPayload,
  ): Promise<DriverAuthorizationList> {
    const { company_id, module_code, file_name, records } = payload;
    const url = `companies/${company_id}/modules/${module_code}/authorized-drivers/bulk`;

    await this.httpHandler.post<void>(url, {
      file_name,
      replace_all: true,
      records: records.map(mapRecordToInput),
    });

    return {
      file_name,
      imported_at: new Date().toISOString(),
      records,
      contract_context: payload.contract_context ?? null,
    };
  }

  public async clearList(scope: AuthorizedDriversScope): Promise<void> {
    const { company_id, module_code } = scope;
    const url = `companies/${company_id}/modules/${module_code}/authorized-drivers`;

    await this.httpHandler.delete<void>(url);
  }
}
