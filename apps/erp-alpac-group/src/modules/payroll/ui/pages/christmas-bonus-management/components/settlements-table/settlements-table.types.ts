import type { ReactNode } from "react";
import type { ChristmasBonusSettlementDto } from "@app/modules/payroll/domain/ApiContract/Responses/christmas-bonus-responses/christmas-bonus-settlement.response";

export type SettlementsTableActions = {
  canPay: boolean;
  isSelected: (id: string) => boolean;
  onToggle: (settlement: ChristmasBonusSettlementDto) => void;
  onPay: (settlement: ChristmasBonusSettlementDto) => void;
  onViewDetail: (settlement: ChristmasBonusSettlementDto) => void;
};

export type SettlementsTableProps = SettlementsTableActions & {
  data: ChristmasBonusSettlementDto[];
  pagination?: ReactNode;
};
