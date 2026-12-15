import { useCallback, useState } from "react";

export function usePayrollDetailModal<TRow>() {
  const [row, setRow] = useState<TRow | null>(null);

  const open = useCallback((next: TRow) => setRow(next), []);
  const close = useCallback(() => setRow(null), []);

  return { row, isOpen: row !== null, open, close };
}
