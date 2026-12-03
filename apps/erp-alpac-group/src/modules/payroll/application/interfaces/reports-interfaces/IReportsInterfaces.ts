import type { GenerateReportRequest } from "@app/modules/payroll/domain/ApiContract/Requests/reports-requests/generate-report-request";
import type {
  DownloadGarnishmentPdfRequest,
  DownloadIndemnificationPdfRequest,
  DownloadIrRetentionCertificatePdfRequest,
  DownloadPurisimaPdfRequest,
  DownloadTravelExpensesTimelinePdfRequest,
} from "@app/modules/payroll/domain/ApiContract/Requests/reports-requests/backend-pdf-reports.request";

export interface IReportsServices {
  generateReports(payload: GenerateReportRequest): Promise<Blob>;
  downloadIndemnificationPdf(payload: DownloadIndemnificationPdfRequest): Promise<Blob>;
  downloadPurisimaPdf(payload: DownloadPurisimaPdfRequest): Promise<Blob>;
  downloadIrRetentionCertificatePdf(
    payload: DownloadIrRetentionCertificatePdfRequest,
  ): Promise<Blob>;
  downloadTravelExpensesTimelinePdf(
    payload: DownloadTravelExpensesTimelinePdfRequest,
  ): Promise<Blob>;
  downloadJudicialSeizuresPdf(payload: DownloadGarnishmentPdfRequest): Promise<Blob>;
  downloadChildSupportGarnishmentsPdf(
    payload: DownloadGarnishmentPdfRequest,
  ): Promise<Blob>;
}
