import { describe, expect, it } from "vitest";

import {
  countDriversInsidePlant,
  filterDriverRows,
  getAuthorizedDriversSummary,
  getClientOptions,
  isDriverBlocked,
  mapAuthorizedDriverToRow,
  resolveDriverRowStatus,
} from "./driver-access.mapping";

import type { DriverAuthorizationRecord } from "../types/driver-authorization.types";

const buildRecord = (
  overrides: Partial<DriverAuthorizationRecord> = {},
): DriverAuthorizationRecord => ({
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
  ...overrides,
});

describe("driver access mapping", () => {
  it("mapea un conductor autorizado como en espera cuando no hay accesos", () => {
    const row = mapAuthorizedDriverToRow(buildRecord(), 0);

    expect(row).toMatchObject({
      id: "0011504850023K-5",
      identification_number: "001-150485-0023K",
      driverName: "Carlos Alberto Mendoza Ruiz",
      licensePlate: "M 245-890",
      clientName: "Distribuidora Central S.A.",
      product: "Descarga",
      status: "waiting",
      entry_number: 0,
      exit_number: 0,
    });
  });

  it("usa el resumen de planta cuando está disponible", () => {
    const row = mapAuthorizedDriverToRow(buildRecord(), 0, {
      entry_number: 2,
      exit_number: 1,
      arrived_at: "2026-12-15T10:00:00Z",
      exited_at: "",
    });

    expect(row.status).toBe("exit");
    expect(row.entry_number).toBe(2);
    expect(row.exit_number).toBe(1);
    expect(row.arrived_time).toBe("2026-12-15T10:00:00Z");
  });

  it("resuelve el estado según entradas y salidas", () => {
    expect(resolveDriverRowStatus(0, 0)).toBe("waiting");
    expect(resolveDriverRowStatus(1, 1)).toBe("entry");
    expect(resolveDriverRowStatus(1, 0)).toBe("exit");
  });

  it("filtra por conductor, identificación y cliente sin distinguir acentos", () => {
    const rows = [
      mapAuthorizedDriverToRow(buildRecord(), 0),
      mapAuthorizedDriverToRow(
        buildRecord({
          id: "otro",
          client_name: "Azucarera del Norte",
          driver_name: "José Ramón Palacios",
          id_number: "002-220690-0041B",
          truck_plate: "LE 901-234",
        }),
        1,
      ),
    ];

    expect(filterDriverRows(rows, { driverName: "jose" })).toHaveLength(1);
    expect(filterDriverRows(rows, { identification: "002-22" })).toHaveLength(1);
    expect(
      filterDriverRows(rows, { clientName: "Azucarera del Norte" }),
    ).toHaveLength(1);
    expect(filterDriverRows(rows, {})).toHaveLength(2);
  });

  it("genera opciones de cliente únicas y ordenadas", () => {
    const rows = [
      mapAuthorizedDriverToRow(buildRecord(), 0),
      mapAuthorizedDriverToRow(
        buildRecord({ id: "b", client_name: "Azucarera del Norte" }),
        1,
      ),
      mapAuthorizedDriverToRow(buildRecord({ id: "c" }), 2),
    ];

    expect(getClientOptions(rows)).toEqual([
      { value: "Azucarera del Norte", label: "Azucarera del Norte" },
      { value: "Distribuidora Central S.A.", label: "Distribuidora Central S.A." },
    ]);
  });

  it("cuenta los conductores con camión dentro del plantel", () => {
    const rows = [
      mapAuthorizedDriverToRow(buildRecord({ id: "a" }), 0, {
        entry_number: 1,
        exit_number: 0,
      }),
      mapAuthorizedDriverToRow(buildRecord({ id: "b" }), 1, {
        entry_number: 1,
        exit_number: 1,
      }),
      mapAuthorizedDriverToRow(buildRecord({ id: "c" }), 2),
    ];

    expect(countDriversInsidePlant(rows)).toBe(1);
  });

  it("conserva el estado del conductor de la lista cargada", () => {
    const active = mapAuthorizedDriverToRow(buildRecord(), 0);
    const blocked = mapAuthorizedDriverToRow(
      buildRecord({ id: "bloqueado", status: "bloqueado" }),
      1,
    );

    expect(active.authorizationStatus).toBe("activo");
    expect(isDriverBlocked(active)).toBe(false);
    expect(blocked.authorizationStatus).toBe("bloqueado");
    expect(isDriverBlocked(blocked)).toBe(true);
  });

  it("filtra por estado del conductor", () => {
    const rows = [
      mapAuthorizedDriverToRow(buildRecord({ id: "a" }), 0),
      mapAuthorizedDriverToRow(
        buildRecord({ id: "b", status: "bloqueado" }),
        1,
      ),
    ];

    expect(
      filterDriverRows(rows, { authorizationStatus: "activo" }),
    ).toHaveLength(1);
    expect(
      filterDriverRows(rows, { authorizationStatus: "bloqueado" }),
    ).toHaveLength(1);
    expect(filterDriverRows(rows, {})).toHaveLength(2);
  });

  it("resume conductores activos y bloqueados de la lista", () => {
    const records = [
      buildRecord({ id: "a" }),
      buildRecord({ id: "b" }),
      buildRecord({ id: "c", status: "bloqueado" }),
    ];

    expect(getAuthorizedDriversSummary(records)).toEqual({
      total: 3,
      active: 2,
      blocked: 1,
    });
    expect(getAuthorizedDriversSummary([])).toEqual({
      total: 0,
      active: 0,
      blocked: 0,
    });
  });

  it("no cuenta camiones de conductores bloqueados dentro del plantel", () => {
    const rows = [
      mapAuthorizedDriverToRow(buildRecord({ id: "activo" }), 0, {
        entry_number: 1,
        exit_number: 0,
      }),
      mapAuthorizedDriverToRow(
        buildRecord({ id: "bloqueado", status: "bloqueado" }),
        1,
        { entry_number: 1, exit_number: 0 },
      ),
    ];

    expect(countDriversInsidePlant(rows)).toBe(1);
  });
});
