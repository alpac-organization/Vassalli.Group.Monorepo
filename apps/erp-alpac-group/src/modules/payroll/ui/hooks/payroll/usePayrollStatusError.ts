import { useCallback, useState } from "react";

type UsePayrollStatusErrorProps = {
  hasSelection: boolean;
  isError: boolean;
  isFetching: boolean;
};

export function usePayrollStatusError({
  hasSelection,
  isError,
  isFetching,
}: UsePayrollStatusErrorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [wasFailing, setWasFailing] = useState(false);

  const isFailing = hasSelection && isError && !isFetching;

  if (isFailing !== wasFailing) {
    setWasFailing(isFailing);
    if (isFailing) setIsOpen(true);
  }
  if (!isError && isOpen) setIsOpen(false);

  const dismiss = useCallback(() => setIsOpen(false), []);

  return { isOpen, dismiss };
}
