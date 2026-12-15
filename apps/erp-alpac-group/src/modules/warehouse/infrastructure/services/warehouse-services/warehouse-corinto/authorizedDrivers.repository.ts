import { HttpAuthorizedDriversRepository } from "./HttpAuthorizedDriversRepository";
import { LocalAuthorizedDriversRepository } from "./LocalAuthorizedDriversRepository";

import type { IAuthorizedDriversRepository } from "@app/modules/warehouse/application/interfaces/warehouse-interfaces/warehouse-corinto/authorized-drivers/IAuthorizedDriversRepository";

export type AuthorizedDriversSource = "local" | "api";

const resolveSource = (): AuthorizedDriversSource =>
  import.meta.env.VITE_CORINTO_DRIVERS_SOURCE === "api" ? "api" : "local";

/** Origen activo de la lista de conductores autorizados. */
export const authorizedDriversSource: AuthorizedDriversSource = resolveSource();

/**
 * Repositorio activo según `VITE_CORINTO_DRIVERS_SOURCE`:
 * - `local` (default): localStorage, solo mismo navegador.
 * - `api`: endpoints reales de almacén.
 */
export const authorizedDriversRepository: IAuthorizedDriversRepository =
  authorizedDriversSource === "api"
    ? new HttpAuthorizedDriversRepository()
    : new LocalAuthorizedDriversRepository();
