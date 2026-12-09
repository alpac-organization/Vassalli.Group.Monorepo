export type AdvanceDetailModalProps = {
  advanceId: string;
  onClose: () => void;
  onRequestError?: (message?: string) => void;
};
