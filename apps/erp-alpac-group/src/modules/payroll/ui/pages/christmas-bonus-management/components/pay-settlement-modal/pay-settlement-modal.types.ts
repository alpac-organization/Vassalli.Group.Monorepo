import type { ChristmasBonusSettlementDto } from "@app/modules/payroll/domain/ApiContract/Responses/christmas-bonus-responses/christmas-bonus-settlement.response";

export type PaySettlementModalProps = {
  settlement: ChristmasBonusSettlementDto;
  onClose: () => void;
  onRequestError?: (message?: string) => void;
};
