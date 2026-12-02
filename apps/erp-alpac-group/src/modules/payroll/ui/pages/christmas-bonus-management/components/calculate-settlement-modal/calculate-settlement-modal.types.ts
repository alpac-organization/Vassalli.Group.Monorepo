export type CalculateSettlementModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onRequestError?: (message?: string) => void;
};
