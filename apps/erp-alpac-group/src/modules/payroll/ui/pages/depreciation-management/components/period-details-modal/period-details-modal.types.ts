import type { DepreciationPeriodResponse } from "@app/modules/payroll/domain/ApiContract/Responses/depreciation-responses/depreciation-period.response";

export type PeriodDetailsModalProps = {
  isOpen: boolean;
  onClose: () => void;
  period: DepreciationPeriodResponse | null;
};

export type PaymentsTableSelection = {
  isSelectable: (paymentId: string) => boolean;
  isSelected: (paymentId: string) => boolean;
  onToggle: (paymentId: string) => void;
};

export type PaymentBatchAction = "approve" | "confirm";
