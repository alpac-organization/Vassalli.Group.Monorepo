import {
  clearDriverAuthorizationList,
  getDriverAuthorizationList,
  saveDriverAuthorizationList,
} from "@app/modules/warehouse/ui/warehouse-corinto/mock/driver-authorization.mock";
import { buildDriverAuthorizationStorageKey } from "@app/modules/warehouse/ui/warehouse-corinto/utils/driver-authorization.constants";

import type {
  AuthorizedDriversQuery,
  AuthorizedDriversScope,
  IAuthorizedDriversRepository,
  SaveAuthorizedDriversPayload,
} from "@app/modules/warehouse/application/interfaces/warehouse-interfaces/warehouse-corinto/authorized-drivers/IAuthorizedDriversRepository";
import type { DriverAuthorizationList } from "@app/modules/warehouse/ui/warehouse-corinto/types/driver-authorization.types";

/**
 * Implementación local (localStorage) del repositorio de conductores autorizados.
 *
 * Sirve como respaldo mientras el API de Corinto no exponga los endpoints.
 * Solo comparte la lista dentro del mismo navegador y equipo.
 */
export class LocalAuthorizedDriversRepository
  implements IAuthorizedDriversRepository
{
  public getList(
    query: AuthorizedDriversQuery,
  ): Promise<DriverAuthorizationList | null> {
    return Promise.resolve(
      getDriverAuthorizationList(this.buildStorageKey(query)),
    );
  }

  public saveList(
    payload: SaveAuthorizedDriversPayload,
  ): Promise<DriverAuthorizationList> {
    const list: DriverAuthorizationList = {
      file_name: payload.file_name,
      imported_at: new Date().toISOString(),
      records: payload.records,
      contract_context: payload.contract_context ?? null,
    };

    saveDriverAuthorizationList(list, this.buildStorageKey(payload));

    return Promise.resolve(list);
  }

  public clearList(scope: AuthorizedDriversScope): Promise<void> {
    clearDriverAuthorizationList(this.buildStorageKey(scope));
    return Promise.resolve();
  }

  private buildStorageKey(scope: AuthorizedDriversScope): string {
    return buildDriverAuthorizationStorageKey(
      scope.company_id,
      scope.module_code,
    );
  }
}
