export type SettlementDetailModalProps = {
  settlementId: string;
  onClose: () => void;
  onRequestError?: (message?: string) => void;
};
