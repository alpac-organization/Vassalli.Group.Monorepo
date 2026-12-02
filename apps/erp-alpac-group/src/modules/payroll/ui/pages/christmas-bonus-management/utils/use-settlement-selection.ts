import type { ChristmasBonusSettlementDto } from "@app/modules/payroll/domain/ApiContract/Responses/christmas-bonus-responses/christmas-bonus-settlement.response";
import { isSettlementPayable } from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/christmas-bonus-settlement.utils";
import { useCallback, useMemo, useState } from "react";

export const useSettlementSelection = (
  pageSettlements: ChristmasBonusSettlementDto[],
) => {
  const [selection, setSelection] = useState<ReadonlyMap<string, string>>(
    new Map(),
  );

  const pageSelectable = useMemo(
    () => pageSettlements.filter(isSettlementPayable),
    [pageSettlements],
  );

  const selectedIds = useMemo(() => [...selection.keys()], [selection]);

  const maxCutoffDate = useMemo(
    () => [...selection.values()].reduce((max, date) => (date > max ? date : max), ""),
    [selection],
  );

  const allPageSelected =
    pageSelectable.length > 0 &&
    pageSelectable.every((settlement) => selection.has(settlement.id));

  const toggle = useCallback((settlement: ChristmasBonusSettlementDto) => {
    setSelection((previous) => {
      const next = new Map(previous);
      if (!next.delete(settlement.id)) {
        next.set(settlement.id, settlement.cutoff_date);
      }
      return next;
    });
  }, []);

  const togglePage = useCallback(() => {
    setSelection((previous) => {
      const next = new Map(previous);
      pageSelectable.forEach((settlement) => {
        if (allPageSelected) {
          next.delete(settlement.id);
        } else {
          next.set(settlement.id, settlement.cutoff_date);
        }
      });
      return next;
    });
  }, [pageSelectable, allPageSelected]);

  const clear = useCallback(() => setSelection(new Map()), []);

  return {
    selectedIds,
    selectedCount: selection.size,
    maxCutoffDate,
    pageSelectableCount: pageSelectable.length,
    allPageSelected,
    isSelected: (id: string) => selection.has(id),
    toggle,
    togglePage,
    clear,
  };
};
