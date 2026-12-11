import * as XLSX from "xlsx";
import { describe, expect, it } from "vitest";

import { DRIVER_AUTHORIZATION_HEADERS } from "./driver-authorization.constants";
import {
  parseDriverAuthorizationBuffer,
  parseDriverAuthorizationDate,
} from "./driver-authorization.parser";

const buildSpreadsheet = (rows: unknown[][]): ArrayBuffer => {
  const worksheet = XLSX.utils.aoa_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(
    workbook,
    worksheet,
    "Formato_Para_Cliente",
  );
  return XLSX.write(workbook, {
    type: "array",
    bookType: "xlsx",
  }) as ArrayBuffer;
};

const header = [...DRIVER_AUTHORIZATION_HEADERS];

const validRow = [
  "1",
  "Distribuidora Central S.A.",
  "Carlos Alberto Mendoza Ruiz",
  "001-150485-0023K",
  "8845-1234",
  "2028-12-15",
  "M 245-890",
  "RM 102-334",
  "Freightliner Blanco",
  "MSKU9045123 / #884920",
  "Descarga",
  "OC-2026-0894",
  "Recurrente",
  "2026-12-31",
  "Activo",
];

describe("parseDriverAuthorizationBuffer", () => {
  it("lee el formato del cliente, importa válidas y reporta errores", () => {
    const buffer = buildSpreadsheet([
      ["Formato de Registro de Conductores y Cabezales Autorizados"],
      ["Plantilla operativa para el cliente"],
      [],
      header,
      validRow,
      [
        "2",
        "Logística Pacífico",
        "Manuel Antonio Guevara",
        "",
        "8920-4411",
        "2027-06-30",
        "CH 189-210",
        "RM 209-112",
        "International Rojo",
        "N/A",
        "Carga",
        "SOL-112",
        "Acceso Único",
        "2026-12-11",
        "Bloqueado",
      ],
      [
        "3",
        "Logística Pacífico",
        "Ana María Pérez",
        "001-111111-0001A",
        "8888-1111",
        "2027-06-30",
        "CH 189-210",
        "RM 209-112",
        "International Rojo",
        "N/A",
        "Carga",
        "SOL-113",
        "Acceso Único",
        "2026-12-11",
        "Activo",
      ],
      [
        "4",
        "Logística Pacífico",
        "Pedro José Ramírez",
        "001-222222-0002B",
        "8777-2222",
        "2027-06-30",
        "M 245-890",
        "RM 300-001",
        "Kenworth Azul",
        "N/A",
        "Carga",
        "SOL-114",
        "Acceso Único",
        "2026-12-11",
        "Activo",
      ],
      [
        "5",
        "Logística Pacífico",
        "Carlos Alberto Mendoza Ruiz",
        "001-150485-0023K",
        "8666-3333",
        "2027-06-30",
        "M 999-999",
        "RM 300-002",
        "Kenworth Azul",
        "N/A",
        "Carga",
        "SOL-115",
        "Acceso Único",
        "2026-12-11",
        "Activo",
      ],
    ]);

    const result = parseDriverAuthorizationBuffer(buffer);

    expect(result.sheet_name).toBe("Formato_Para_Cliente");
    expect(result.total_rows).toBe(5);
    expect(result.records).toHaveLength(2);
    expect(result.records[0]).toMatchObject({
      driver_name: "Carlos Alberto Mendoza Ruiz",
      id_number: "001-150485-0023K",
      truck_plate: "M 245-890",
      trailer_plate: "RM 102-334",
      status: "activo",
      license_expiration: "2028-12-15",
      pass_expiration: "2026-12-31",
    });

    expect(result.errors).toHaveLength(3);
    expect(result.errors[0]?.reason).toContain("Campos obligatorios vacíos");
    expect(result.errors[1]?.reason).toContain("Placa cabezal duplicada");
    expect(result.errors[2]?.reason).toContain("Cédula duplicada");
  });

  it("lanza error cuando faltan columnas requeridas", () => {
    const buffer = buildSpreadsheet([
      [
        "Empresa / Cliente",
        "Nombre Completo Conductor",
        "Cédula / Pasaporte",
        "Placa Cabezal",
      ],
      ["Cliente", "Conductor", "001", "M 123-456"],
    ]);

    expect(() => parseDriverAuthorizationBuffer(buffer)).toThrow(
      /columnas requeridas/,
    );
  });
});

describe("parseDriverAuthorizationDate", () => {
  it("soporta ISO, dd/mm/yyyy, mm/yyyy y serial de Excel", () => {
    expect(parseDriverAuthorizationDate("2028-12-15")).toBe("2028-12-15");
    expect(parseDriverAuthorizationDate("15/12/2028")).toBe("2028-12-15");
    expect(parseDriverAuthorizationDate("12/2028")).toBe("2028-12-31");
    expect(parseDriverAuthorizationDate(45292)).toBe("2024-01-01");
    expect(parseDriverAuthorizationDate("fecha inválida")).toBeNull();
  });
});
