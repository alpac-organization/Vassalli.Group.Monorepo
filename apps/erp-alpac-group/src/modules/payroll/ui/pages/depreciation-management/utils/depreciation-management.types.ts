import type { EnumType } from "@app/shared/types/enum.type";

export type DepreciationFilterValues = {
  branch_id: string;
  status: string;
};

export type DepreciationTabProps = {
  branchOptions: EnumType[];
  branchId: string;
  onBranchChange: (branchId: string) => void;
};

export type DepreciationReportType = "branch-history" | "collaborator-history";
