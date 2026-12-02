import type { ReactNode } from "react";
import type { ChristmasBonusSettlementDto } from "@app/modules/payroll/domain/ApiContract/Responses/christmas-bonus-responses/christmas-bonus-settlement.response";

export type SettlementsTableProps = {
  data: ChristmasBonusSettlementDto[];
  pagination?: ReactNode;
};
