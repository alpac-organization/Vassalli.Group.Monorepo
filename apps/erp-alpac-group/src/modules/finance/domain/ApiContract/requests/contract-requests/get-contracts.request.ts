import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

/**
 * Request del listado de contratos.
 *
 * El filtrado y la paginación se resuelven en el cliente mientras no exista
 * paginación en el backend.
 */
export interface GetContractsRequest extends BaseRequest {}
