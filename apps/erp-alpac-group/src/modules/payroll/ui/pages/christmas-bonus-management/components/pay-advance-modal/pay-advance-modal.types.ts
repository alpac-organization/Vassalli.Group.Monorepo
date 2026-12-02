import type { ChristmasBonusAdvanceDto } from "@app/modules/payroll/domain/ApiContract/Responses/christmas-bonus-responses/christmas-bonus-advance.response";

export type PayAdvanceModalProps = {
  advance: ChristmasBonusAdvanceDto;
  onClose: () => void;
  onRequestSuccess?: (message: string) => void;
  onRequestError?: (message?: string) => void;
};
