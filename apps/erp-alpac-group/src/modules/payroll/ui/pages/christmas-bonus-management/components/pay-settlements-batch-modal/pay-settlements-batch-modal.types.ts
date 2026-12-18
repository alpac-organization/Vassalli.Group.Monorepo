export type PaySettlementsBatchModalProps = {
  endYear: number;
  settlementIds?: string[];
  minPaidAt?: string;
  onClose: () => void;
  onPaid?: () => void;
  onRequestError?: (message?: string) => void;
};
