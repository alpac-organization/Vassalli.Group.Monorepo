import type { EnumType } from "@app/shared/types/enum.type";

export type OpenPeriodModalProps = {
  isOpen: boolean;
  onClose: () => void;
  branchOptions: EnumType[];
  branchId: string;
  onRequestSuccess?: (message: string) => void;
  onRequestError?: (message?: string) => void;
};

export type OpenPeriodFormValues = {
  branch_id: string;
  month: string;
};
