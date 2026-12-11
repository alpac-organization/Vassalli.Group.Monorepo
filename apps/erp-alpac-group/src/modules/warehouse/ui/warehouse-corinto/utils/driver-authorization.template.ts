import * as XLSX from "xlsx";

import {
  DRIVER_AUTHORIZATION_EXAMPLE_ROW,
  DRIVER_AUTHORIZATION_HEADERS,
  DRIVER_AUTHORIZATION_TEMPLATE_FILE,
  DRIVER_AUTHORIZATION_TEMPLATE_SHEET,
} from "./driver-authorization.constants";

export const downloadDriverAuthorizationTemplate = (): void => {
  const worksheet = XLSX.utils.aoa_to_sheet([
    ["Formato de Registro de Conductores y Cabezales Autorizados"],
    [
      "Plantilla operativa para que el cliente complete y envíe previo al ingreso al plantel",
    ],
    [],
    [...DRIVER_AUTHORIZATION_HEADERS],
    [...DRIVER_AUTHORIZATION_EXAMPLE_ROW],
  ]);

  worksheet["!cols"] = DRIVER_AUTHORIZATION_HEADERS.map(() => ({ wch: 24 }));

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(
    workbook,
    worksheet,
    DRIVER_AUTHORIZATION_TEMPLATE_SHEET,
  );
  XLSX.writeFile(workbook, DRIVER_AUTHORIZATION_TEMPLATE_FILE);
};
