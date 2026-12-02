import type { DepreciationReportType } from "@app/modules/payroll/ui/pages/depreciation-management/utils/depreciation-management.types";

export type DepreciationReportsModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onContinue: (reportType: DepreciationReportType) => void;
};
