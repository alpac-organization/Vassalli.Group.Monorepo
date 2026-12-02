export type PaySettlementsBatchModalProps = {
  settlementIds?: string[];
  minPaidAt?: string;
  onClose: () => void;
  onPaid?: () => void;
  onRequestError?: (message?: string) => void;
};
