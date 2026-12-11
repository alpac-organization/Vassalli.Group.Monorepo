import * as XLSX from "xlsx";

import { DRIVER_AUTHORIZATION_TEMPLATE_SHEET } from "./driver-authorization.constants";

import type {
  DriverAuthorizationIssue,
  DriverAuthorizationParseResult,
  DriverAuthorizationRecord,
  DriverAuthorizationStatus,
} from "../types/driver-authorization.types";

type CellValue = string | number | boolean | Date | null | undefined;

type ColumnField = Exclude<
  keyof DriverAuthorizationRecord,
  "id" | "row_number"
>;

const FIELD_LABELS: Record<ColumnField, string> = {
  client_name: "Empresa / Cliente",
  driver_name: "Nombre Completo Conductor",
  id_number: "Cédula / Pasaporte",
  phone: "Teléfono Celular",
  license_expiration: "Vigencia Licencia",
  truck_plate: "Placa Cabezal",
  trailer_plate: "Placa Remolque / Furgón",
  truck_description: "Marca y Color Cabezal",
  container_seal: "No. Contenedor / Marchamo",
  entry_reason: "Motivo Ingreso",
  order_reference: "No. Orden / Cita",
  pass_type: "Tipo de Pase",
  pass_expiration: "Fecha Vencimiento Pase",
  status: "Estado (Uso Interno)",
};

const REQUIRED_FIELDS: ColumnField[] = [
  "client_name",
  "driver_name",
  "id_number",
  "phone",
  "license_expiration",
  "truck_plate",
  "trailer_plate",
  "truck_description",
  "entry_reason",
  "order_reference",
  "pass_type",
  "pass_expiration",
];

const COLUMN_MATCHERS: Array<{
  field: ColumnField;
  matches: (header: string) => boolean;
}> = [
  {
    field: "id_number",
    matches: (header) =>
      header.includes("cedula") || header.includes("pasaporte"),
  },
  {
    field: "truck_plate",
    matches: (header) =>
      header.includes("placa") &&
      (header.includes("cabezal") ||
        header.includes("tracto") ||
        header.includes("camion")),
  },
  {
    field: "trailer_plate",
    matches: (header) =>
      header.includes("placa") &&
      (header.includes("remolque") ||
        header.includes("furgon") ||
        header.includes("rastra") ||
        header.includes("plataforma")),
  },
  {
    field: "pass_expiration",
    matches: (header) =>
      header.includes("vencimiento") && header.includes("pase"),
  },
  {
    field: "pass_type",
    matches: (header) => header.includes("tipo") && header.includes("pase"),
  },
  {
    field: "license_expiration",
    matches: (header) => header.includes("licencia"),
  },
  {
    field: "order_reference",
    matches: (header) =>
      header.includes("orden") ||
      header.includes("cita") ||
      header.includes("guia"),
  },
  {
    field: "entry_reason",
    matches: (header) => header.includes("motivo"),
  },
  {
    field: "container_seal",
    matches: (header) =>
      header.includes("contenedor") || header.includes("marchamo"),
  },
  {
    field: "truck_description",
    matches: (header) =>
      header.includes("marca") || header.includes("color"),
  },
  {
    field: "phone",
    matches: (header) =>
      header.includes("telefono") || header.includes("celular"),
  },
  {
    field: "driver_name",
    matches: (header) =>
      header.includes("nombre") && header.includes("conductor"),
  },
  {
    field: "client_name",
    matches: (header) =>
      header.includes("empresa") || header.includes("cliente"),
  },
  {
    field: "status",
    matches: (header) => header.includes("estado"),
  },
];

const HEADER_SCAN_LIMIT = 15;

const pad = (value: number): string => String(value).padStart(2, "0");

const createIsoDate = (
  year: number,
  month: number,
  day: number,
): string | null => {
  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day)
  ) {
    return null;
  }

  if (year < 1900 || year > 2100 || month < 1 || month > 12) return null;

  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return `${year}-${pad(month)}-${pad(day)}`;
};

const lastDayOfMonth = (year: number, month: number): number =>
  new Date(Date.UTC(year, month, 0)).getUTCDate();

const toText = (value: CellValue): string => {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) {
    return Number.isNaN(value.getTime())
      ? ""
      : `${value.getUTCFullYear()}-${pad(value.getUTCMonth() + 1)}-${pad(
          value.getUTCDate(),
        )}`;
  }

  return String(value).trim();
};

const normalizeHeader = (value: CellValue): string =>
  toText(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const normalizeKey = (value: string): string =>
  value.toUpperCase().replace(/[^A-Z0-9]/g, "");

export const parseDriverAuthorizationDate = (
  value: CellValue,
): string | null => {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    return createIsoDate(
      value.getUTCFullYear(),
      value.getUTCMonth() + 1,
      value.getUTCDate(),
    );
  }

  if (typeof value === "number" && Number.isFinite(value)) {
    const parsed = XLSX.SSF.parse_date_code(value);
    if (!parsed) return null;
    return createIsoDate(parsed.y, parsed.m, parsed.d);
  }

  const raw = toText(value);
  if (!raw) return null;

  const isoMatch = raw.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  if (isoMatch) {
    return createIsoDate(
      Number(isoMatch[1]),
      Number(isoMatch[2]),
      Number(isoMatch[3]),
    );
  }

  const dayFirstMatch = raw.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{2,4})$/);
  if (dayFirstMatch) {
    const day = Number(dayFirstMatch[1]);
    const month = Number(dayFirstMatch[2]);
    let year = Number(dayFirstMatch[3]);
    if (year < 100) year += year >= 70 ? 1900 : 2000;
    return createIsoDate(year, month, day);
  }

  const monthYearMatch = raw.match(/^(\d{1,2})[-/](\d{4})$/);
  if (monthYearMatch) {
    const month = Number(monthYearMatch[1]);
    const year = Number(monthYearMatch[2]);
    if (month < 1 || month > 12) return null;
    return createIsoDate(year, month, lastDayOfMonth(year, month));
  }

  return null;
};

const parseStatus = (value: string): DriverAuthorizationStatus | null => {
  const normalized = normalizeHeader(value);
  if (!normalized) return "activo";
  if (normalized.includes("activo") || normalized.includes("active")) {
    return "activo";
  }
  if (
    normalized.includes("bloqueado") ||
    normalized.includes("blocked") ||
    normalized.includes("inactivo")
  ) {
    return "bloqueado";
  }
  return null;
};

const buildColumnMapping = (
  row: CellValue[],
): Partial<Record<ColumnField, number>> => {
  const mapping: Partial<Record<ColumnField, number>> = {};

  row.forEach((cell, index) => {
    const header = normalizeHeader(cell);
    if (!header) return;

    for (const matcher of COLUMN_MATCHERS) {
      if (mapping[matcher.field] !== undefined) continue;
      if (matcher.matches(header)) {
        mapping[matcher.field] = index;
        break;
      }
    }
  });

  return mapping;
};

const findHeaderRowIndex = (rows: CellValue[][]): number => {
  const limit = Math.min(rows.length, HEADER_SCAN_LIMIT);

  for (let index = 0; index < limit; index += 1) {
    const mapping = buildColumnMapping(rows[index] ?? []);
    if (
      mapping.id_number !== undefined &&
      mapping.driver_name !== undefined &&
      mapping.truck_plate !== undefined
    ) {
      return index;
    }
  }

  return -1;
};

const isRowEmpty = (row: CellValue[]): boolean =>
  row.every((cell) => toText(cell) === "");

const issue = (
  rowNumber: number,
  driverName: string,
  idNumber: string,
  reason: string,
): DriverAuthorizationIssue => ({
  row_number: rowNumber,
  driver_name: driverName || "—",
  id_number: idNumber || "—",
  reason,
});

export const parseDriverAuthorizationBuffer = (
  buffer: ArrayBuffer,
): DriverAuthorizationParseResult => {
  const workbook = XLSX.read(buffer, { type: "array", cellDates: true });

  if (workbook.SheetNames.length === 0) {
    throw new Error("El archivo no contiene hojas para procesar.");
  }

  const sheetName = workbook.SheetNames.includes(
    DRIVER_AUTHORIZATION_TEMPLATE_SHEET,
  )
    ? DRIVER_AUTHORIZATION_TEMPLATE_SHEET
    : workbook.SheetNames[0];

  const sheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json(sheet, {
    header: 1,
    raw: true,
    defval: "",
  }) as unknown as CellValue[][];

  const headerRowIndex = findHeaderRowIndex(rows);

  if (headerRowIndex === -1) {
    throw new Error(
      "No se encontró la fila de encabezados. Verifica que el archivo use el formato enviado por el cliente.",
    );
  }

  const mapping = buildColumnMapping(rows[headerRowIndex] ?? []);
  const missingColumns = REQUIRED_FIELDS.filter(
    (field) => mapping[field] === undefined,
  ).map((field) => FIELD_LABELS[field]);

  if (missingColumns.length > 0) {
    throw new Error(
      `El archivo no contiene las columnas requeridas: ${missingColumns.join(
        ", ",
      )}.`,
    );
  }

  const records: DriverAuthorizationRecord[] = [];
  const errors: DriverAuthorizationIssue[] = [];
  const warnings: DriverAuthorizationIssue[] = [];
  const seenIdNumbers = new Map<string, number>();
  const seenTruckPlates = new Map<string, number>();
  const today = new Date();
  const todayIso = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(
    today.getDate(),
  )}`;

  let totalRows = 0;

  for (let index = headerRowIndex + 1; index < rows.length; index += 1) {
    const row = rows[index] ?? [];

    if (isRowEmpty(row)) continue;

    totalRows += 1;
    const rowNumber = index + 1;

    const cellAt = (field: ColumnField): CellValue => {
      const columnIndex = mapping[field];
      return columnIndex === undefined ? "" : row[columnIndex];
    };

    const clientName = toText(cellAt("client_name"));
    const driverName = toText(cellAt("driver_name"));
    const idNumber = toText(cellAt("id_number"));
    const phone = toText(cellAt("phone"));
    const truckPlate = toText(cellAt("truck_plate"));
    const trailerPlate = toText(cellAt("trailer_plate"));
    const truckDescription = toText(cellAt("truck_description"));
    const containerSeal = toText(cellAt("container_seal"));
    const entryReason = toText(cellAt("entry_reason"));
    const orderReference = toText(cellAt("order_reference"));
    const passType = toText(cellAt("pass_type"));
    const licenseExpirationRaw = cellAt("license_expiration");
    const passExpirationRaw = cellAt("pass_expiration");
    const statusRaw = toText(cellAt("status"));

    const requiredValues: Array<[ColumnField, string]> = [
      ["client_name", clientName],
      ["driver_name", driverName],
      ["id_number", idNumber],
      ["phone", phone],
      ["truck_plate", truckPlate],
      ["trailer_plate", trailerPlate],
      ["truck_description", truckDescription],
      ["entry_reason", entryReason],
      ["order_reference", orderReference],
      ["pass_type", passType],
    ];

    const missingValues = requiredValues
      .filter(([, value]) => !value)
      .map(([field]) => FIELD_LABELS[field]);

    const licenseExpiration = parseDriverAuthorizationDate(
      licenseExpirationRaw,
    );
    const passExpiration = parseDriverAuthorizationDate(passExpirationRaw);
    const status = parseStatus(statusRaw);

    const reasons: string[] = [];

    if (missingValues.length > 0) {
      reasons.push(`Campos obligatorios vacíos: ${missingValues.join(", ")}.`);
    }

    if (!licenseExpiration) {
      reasons.push("Vigencia de licencia vacía o con formato inválido.");
    }

    if (!passExpiration) {
      reasons.push(
        "Fecha de vencimiento del pase vacía o con formato inválido.",
      );
    }

    if (!status) {
      reasons.push(
        `Estado no reconocido: "${statusRaw}". Use Activo o Bloqueado.`,
      );
    }

    if (
      reasons.length > 0 ||
      !licenseExpiration ||
      !passExpiration ||
      !status
    ) {
      errors.push(
        issue(rowNumber, driverName, idNumber, reasons.join(" ").trim()),
      );
      continue;
    }

    const idKey = normalizeKey(idNumber);
    const plateKey = normalizeKey(truckPlate);
    const duplicateIdRow = seenIdNumbers.get(idKey);
    const duplicatePlateRow = seenTruckPlates.get(plateKey);
    const duplicateReasons: string[] = [];

    if (duplicateIdRow !== undefined) {
      duplicateReasons.push(
        `Cédula duplicada en el archivo (fila ${duplicateIdRow}).`,
      );
    }

    if (duplicatePlateRow !== undefined) {
      duplicateReasons.push(
        `Placa cabezal duplicada en el archivo (fila ${duplicatePlateRow}).`,
      );
    }

    if (duplicateReasons.length > 0) {
      errors.push(
        issue(
          rowNumber,
          driverName,
          idNumber,
          duplicateReasons.join(" ").trim(),
        ),
      );
      continue;
    }

    seenIdNumbers.set(idKey, rowNumber);
    seenTruckPlates.set(plateKey, rowNumber);

    if (licenseExpiration < todayIso) {
      warnings.push(
        issue(
          rowNumber,
          driverName,
          idNumber,
          `Licencia vencida desde ${licenseExpiration}.`,
        ),
      );
    }

    if (passExpiration < todayIso) {
      warnings.push(
        issue(
          rowNumber,
          driverName,
          idNumber,
          `Pase vencido desde ${passExpiration}.`,
        ),
      );
    }

    records.push({
      id: `${idKey}-${rowNumber}`,
      row_number: rowNumber,
      client_name: clientName,
      driver_name: driverName,
      id_number: idNumber,
      phone,
      license_expiration: licenseExpiration,
      truck_plate: truckPlate,
      trailer_plate: trailerPlate,
      truck_description: truckDescription,
      container_seal: containerSeal,
      entry_reason: entryReason,
      order_reference: orderReference,
      pass_type: passType,
      pass_expiration: passExpiration,
      status,
    });
  }

  return {
    sheet_name: sheetName,
    total_rows: totalRows,
    records,
    errors,
    warnings,
  };
};

export const parseDriverAuthorizationExcel = async (
  file: File,
): Promise<DriverAuthorizationParseResult> => {
  const buffer = await file.arrayBuffer();
  return parseDriverAuthorizationBuffer(buffer);
};
