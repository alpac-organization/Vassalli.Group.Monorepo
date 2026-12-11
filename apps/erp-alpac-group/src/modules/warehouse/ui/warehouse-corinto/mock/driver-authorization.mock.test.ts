import { beforeEach, describe, expect, it } from "vitest";

import {
  clearDriverAuthorizationList,
  getDriverAuthorizationList,
  saveDriverAuthorizationList,
} from "./driver-authorization.mock";
import { DRIVER_AUTHORIZATION_STORAGE_KEY } from "../utils/driver-authorization.constants";

import type { DriverAuthorizationList } from "../types/driver-authorization.types";

const buildList = (): DriverAuthorizationList => ({
  file_name: "conductores.xlsx",
  imported_at: "2026-12-11T10:00:00.000Z",
  records: [
    {
      id: "0011504850023K-5",
      row_number: 5,
      client_name: "Distribuidora Central S.A.",
      driver_name: "Carlos Alberto Mendoza Ruiz",
      id_number: "001-150485-0023K",
      phone: "8845-1234",
      license_expiration: "2028-12-15",
      truck_plate: "M 245-890",
      trailer_plate: "RM 102-334",
      truck_description: "Freightliner Blanco",
      container_seal: "MSKU9045123 / #884920",
      entry_reason: "Descarga",
      order_reference: "OC-2026-0894",
      pass_type: "Recurrente",
      pass_expiration: "2026-12-31",
      status: "activo",
    },
  ],
});

describe("driver authorization storage", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("guarda y recupera la lista cargada", () => {
    const list = buildList();

    saveDriverAuthorizationList(list);

    expect(getDriverAuthorizationList()).toEqual(list);
  });

  it("devuelve null cuando no hay lista guardada", () => {
    expect(getDriverAuthorizationList()).toBeNull();
  });

  it("devuelve null cuando el contenido guardado es inválido", () => {
    window.localStorage.setItem(
      DRIVER_AUTHORIZATION_STORAGE_KEY,
      "{ contenido inválido",
    );

    expect(getDriverAuthorizationList()).toBeNull();

    window.localStorage.setItem(
      DRIVER_AUTHORIZATION_STORAGE_KEY,
      JSON.stringify({ file_name: "x.xlsx" }),
    );

    expect(getDriverAuthorizationList()).toBeNull();
  });

  it("elimina la lista guardada", () => {
    saveDriverAuthorizationList(buildList());
    clearDriverAuthorizationList();

    expect(getDriverAuthorizationList()).toBeNull();
    expect(
      window.localStorage.getItem(DRIVER_AUTHORIZATION_STORAGE_KEY),
    ).toBeNull();
  });
});
