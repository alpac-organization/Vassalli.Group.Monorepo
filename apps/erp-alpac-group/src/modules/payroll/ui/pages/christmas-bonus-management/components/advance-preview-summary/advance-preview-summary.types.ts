import type { ChristmasBonusAdvancePreviewDto } from "@app/modules/payroll/domain/ApiContract/Responses/christmas-bonus-responses/christmas-bonus-advance.response";

export type AdvancePreviewSummaryProps = {
  preview?: ChristmasBonusAdvancePreviewDto;
  isLoading?: boolean;
};
