import type { PayrollType } from "@app/modules/payroll/domain/ApiContract/Requests/payroll-requests/payroll-process.request";
import type { PayrollItemResponse } from "@app/modules/payroll/domain/ApiContract/Responses/payroll-responses/get-payroll";
import type { PdfSignatory } from "@app/modules/payroll/ui/pages/nomina/types/payroll.types";


export type PayrollReportCostCenter = {
  costCenterName: string;
  items: PayrollItemResponse[];
  totals: PayrollItemResponse;
  rows: number;
};

export type PayrollReportArea = {
  areaName: string;
  items: PayrollItemResponse[];
  costCenters?: PayrollReportCostCenter[];
  totals: PayrollItemResponse;
  rows: number;
};

export type PayrollReportData = {
  areas: PayrollReportArea[];
  totals: PayrollItemResponse;
  totalRows: number;
};

export type PayrollPdfProps = {
  report: PayrollReportData;
  branchName: string;
  companyName?: string | null;
  startDate?: string;
  endDate?: string;
  visibleKeys: string[];
  typePayroll: PayrollType;
  preparedBy?: PdfSignatory;
  reviewedBy?: PdfSignatory;
  preparedSignatureImageSrc?: string;
  reviewedSignatureImageSrc?: string;
};
