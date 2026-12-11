import { useCallback, useState } from "react";

import {
  clearDriverAuthorizationList,
  getDriverAuthorizationList,
  saveDriverAuthorizationList,
} from "../mock/driver-authorization.mock";
import { parseDriverAuthorizationExcel } from "../utils/driver-authorization.parser";

import type {
  DriverAuthorizationList,
  DriverAuthorizationParseResult,
  DriverAuthorizationRecord,
} from "../types/driver-authorization.types";

export const useDriverAuthorizationList = () => {
  const [list, setList] = useState<DriverAuthorizationList | null>(() =>
    getDriverAuthorizationList(),
  );

  const parseFile = useCallback(
    async (file: File): Promise<DriverAuthorizationParseResult> =>
      parseDriverAuthorizationExcel(file),
    [],
  );

  const saveList = useCallback(
    (
      fileName: string,
      records: DriverAuthorizationRecord[],
    ): DriverAuthorizationList => {
      const nextList: DriverAuthorizationList = {
        file_name: fileName,
        imported_at: new Date().toISOString(),
        records,
      };

      saveDriverAuthorizationList(nextList);
      setList(nextList);

      return nextList;
    },
    [],
  );

  const clearList = useCallback((): void => {
    clearDriverAuthorizationList();
    setList(null);
  }, []);

  return {
    list,
    parseFile,
    saveList,
    clearList,
  };
};
