import type { ReactNode } from "react";
import type { ChristmasBonusAdvanceDto } from "@app/modules/payroll/domain/ApiContract/Responses/christmas-bonus-responses/christmas-bonus-advance.response";

export type AdvancesTableProps = {
  data: ChristmasBonusAdvanceDto[];
  pagination?: ReactNode;
};
