import { useCallback, useMemo, useState } from "react";
import type { DepreciationPaymentStatusEnum } from "@app/modules/payroll/domain/enums/depreciation-enums/depreciation.enum";
import type { DepreciationPaymentResponse } from "@app/modules/payroll/domain/ApiContract/Responses/depreciation-responses/depreciation-payment.response";

export const usePaymentSelection = (
  pagePayments: DepreciationPaymentResponse[],
  actionableStatus: DepreciationPaymentStatusEnum | null,
) => {
  const [selection, setSelection] = useState<ReadonlySet<string>>(new Set());

  const pageSelectableIds = useMemo(
    () =>
      pagePayments.flatMap((payment) =>
        payment.depreciation_payment_id && payment.status === actionableStatus
          ? [payment.depreciation_payment_id]
          : [],
      ),
    [pagePayments, actionableStatus],
  );

  const selectedIds = useMemo(() => [...selection], [selection]);

  const pageSelectableSet = useMemo(
    () => new Set(pageSelectableIds),
    [pageSelectableIds],
  );

  const allPageSelected =
    pageSelectableIds.length > 0 &&
    pageSelectableIds.every((id) => selection.has(id));

  const toggle = useCallback((id: string) => {
    setSelection((previous) => {
      const next = new Set(previous);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }, []);

  const togglePage = useCallback(() => {
    setSelection((previous) => {
      const next = new Set(previous);
      pageSelectableIds.forEach((id) =>
        allPageSelected ? next.delete(id) : next.add(id),
      );
      return next;
    });
  }, [pageSelectableIds, allPageSelected]);

  const clear = useCallback(() => setSelection(new Set()), []);

  return {
    pageSelectableIds,
    selectedIds,
    isSelectable: (id: string) => pageSelectableSet.has(id),
    isSelected: (id: string) => selection.has(id),
    allPageSelected,
    toggle,
    togglePage,
    clear,
  };
};
