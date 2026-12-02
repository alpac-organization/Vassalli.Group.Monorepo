import type { ReactNode } from "react";
import type { ChristmasBonusAdvanceDto } from "@app/modules/payroll/domain/ApiContract/Responses/christmas-bonus-responses/christmas-bonus-advance.response";

export type AdvancesTableActions = {
  canApprove: boolean;
  canPay: boolean;
  canCancel: boolean;
  onViewDetail: (advance: ChristmasBonusAdvanceDto) => void;
  onApprove: (advance: ChristmasBonusAdvanceDto) => void;
  onPay: (advance: ChristmasBonusAdvanceDto) => void;
  onCancel: (advance: ChristmasBonusAdvanceDto) => void;
};

export type AdvancesTableProps = AdvancesTableActions & {
  data: ChristmasBonusAdvanceDto[];
  pagination?: ReactNode;
};
