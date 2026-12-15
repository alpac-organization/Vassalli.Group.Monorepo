import type {
  DriverAuthorizationContractContext,
  DriverAuthorizationList,
  DriverAuthorizationRecord,
} from "@app/modules/warehouse/ui/warehouse-corinto/types/driver-authorization.types";

/** Identifica la empresa y el módulo sobre el que se opera la lista de conductores. */
export interface AuthorizedDriversScope {
  company_id: string;
  module_code: string;
}

/** Filtros soportados al consultar la lista de conductores autorizados. */
export interface AuthorizedDriversQuery extends AuthorizedDriversScope {
  search?: string;
  client_name?: string;
  status?: string;
  page_number?: number;
  page_size?: number;
}

/** Datos necesarios para reemplazar la lista de conductores autorizados. */
export interface SaveAuthorizedDriversPayload extends AuthorizedDriversScope {
  file_name: string;
  records: DriverAuthorizationRecord[];
  contract_context?: DriverAuthorizationContractContext | null;
}

/**
 * Puerto de acceso a la lista de conductores autorizados.
 *
 * Permite alternar entre una implementación local (desarrollo / demo) y la
 * implementación HTTP real sin cambiar la UI ni los hooks.
 */
export interface IAuthorizedDriversRepository {
  getList(query: AuthorizedDriversQuery): Promise<DriverAuthorizationList | null>;
  saveList(
    payload: SaveAuthorizedDriversPayload,
  ): Promise<DriverAuthorizationList>;
  clearList(scope: AuthorizedDriversScope): Promise<void>;
}
