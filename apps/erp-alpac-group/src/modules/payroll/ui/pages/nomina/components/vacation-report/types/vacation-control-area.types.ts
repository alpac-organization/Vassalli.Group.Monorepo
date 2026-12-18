import type { ReportPermission } from "@app/modules/payroll/ui/pages/nomina/components/vacation-report/types/vacation-control.types";

export type VacationControlAreaRow = {
  rowId: string;
  work_area: string;
  collaborator_code: string;
  collaborator_fullname: string;
  beginning_balance: number | null;
  final_balance: number | null;
  show_balances: boolean;
  permission: ReportPermission | null;
};

export type VacationControlAreaData = {
  areas: {
    areaName: string;
    rows: VacationControlAreaRow[];
    costCenters?: {
      costCenterName: string;
      rows: VacationControlAreaRow[];
      totals: VacationControlAreaTotals;
      collaborators: number;
    }[];
    totals: VacationControlAreaTotals;
    collaborators: number;
  }[];
  totals: VacationControlAreaTotals;
  collaborators: number;
};

export type VacationControlAreaPdfProps = {
  report: VacationControlAreaData;
  branchName: string;
  startDate?: string;
  endDate?: string;
};

export type VacationControlAreaTotals = {
  beginning_balance: string;
  final_balance: string;
  days: string;
  rest_days: string;
  paid_days: string;
};
