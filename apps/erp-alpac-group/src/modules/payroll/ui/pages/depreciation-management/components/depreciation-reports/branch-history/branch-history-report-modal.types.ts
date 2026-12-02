import type { EnumType } from "@app/shared/types/enum.type";

export type BranchHistoryReportModalProps = {
  isOpen: boolean;
  onClose: () => void;
  branchOptions: EnumType[];
  branchId: string;
};

export type BranchHistoryFormValues = {
  branch_id: string;
  year: string;
  month: string;
  period_status: string;
  payment_status: string;
};
