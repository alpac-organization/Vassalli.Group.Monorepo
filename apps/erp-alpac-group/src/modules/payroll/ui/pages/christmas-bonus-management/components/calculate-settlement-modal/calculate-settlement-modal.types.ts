export type CalculateSettlementModalProps = {
  endYear: number;
  isCycleOpen: boolean;
  isOpen: boolean;
  onClose: () => void;
  onRequestError?: (message?: string) => void;
};
