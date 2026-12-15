import { useCallback, useState } from "react";
import {
  payrollColumns,
  type PayrollColumnDef,
} from "@app/modules/payroll/ui/pages/nomina/components/payroll-table/utils/payroll-columns";

type VisibleKeysUpdate = string[] | ((previous: string[]) => string[]);

export const reconcileVisibleKeys = (
  previous: string[],
  columns: readonly PayrollColumnDef[],
): string[] => {
  const allowedKeys = columns.map((column) => column.key as string);
  const allowed = new Set(allowedKeys);
  const kept = previous.filter((key) => allowed.has(key));
  const additions = allowedKeys.filter((key) => !kept.includes(key));
  return [...kept, ...additions];
};

export function usePayrollColumnVisibility(
  columns: readonly PayrollColumnDef[],
) {
  const [state, setState] = useState(() => ({
    columns,
    keys: reconcileVisibleKeys(
      payrollColumns.map((column) => column.key as string),
      columns,
    ),
  }));

  let current = state;
  if (state.columns !== columns) {
    current = { columns, keys: reconcileVisibleKeys(state.keys, columns) };
    setState(current);
  }

  const setVisibleKeys = useCallback((update: VisibleKeysUpdate) => {
    setState((previous) => ({
      ...previous,
      keys: typeof update === "function" ? update(previous.keys) : update,
    }));
  }, []);

  return [current.keys, setVisibleKeys] as const;
}
