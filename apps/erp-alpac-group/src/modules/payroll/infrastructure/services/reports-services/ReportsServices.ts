import type { IHttpHandler } from "@app/core/ports";
import type { IReportsServices } from "@app/modules/payroll/application/interfaces/reports-interfaces/IReportsInterfaces";
import type {
  DownloadGarnishmentPdfRequest,
  DownloadIndemnificationPdfRequest,
  DownloadIrRetentionCertificatePdfRequest,
  DownloadPurisimaPdfRequest,
  DownloadTravelExpensesTimelinePdfRequest,
} from "@app/modules/payroll/domain/ApiContract/Requests/reports-requests/backend-pdf-reports.request";
import { cleanParams } from "@app/shared/utils/object.utils";

export class ReportsServices implements IReportsServices {
  private apiHandler: IHttpHandler;
  constructor(httpHandler: IHttpHandler) {
    this.apiHandler = httpHandler;
  }

  public async downloadIndemnificationPdf(
    payload: DownloadIndemnificationPdfRequest,
  ): Promise<Blob> {
    const { company_id, module_code, ...rest } = payload;
    return this.apiHandler.get<Blob>(
      `/companies/${company_id}/modules/${module_code}/reports/indemnification/pdf`,
      {
        params: cleanParams(rest),
        responseType: "blob",
      },
    );
  }

  public async downloadPurisimaPdf(
    payload: DownloadPurisimaPdfRequest,
  ): Promise<Blob> {
    const { company_id, module_code, ...rest } = payload;
    return this.apiHandler.get<Blob>(
      `/companies/${company_id}/modules/${module_code}/reports/purisima/pdf`,
      {
        params: cleanParams(rest),
        responseType: "blob",
      },
    );
  }

  public async downloadIrRetentionCertificatePdf(
    payload: DownloadIrRetentionCertificatePdfRequest,
  ): Promise<Blob> {
    const { company_id, module_code, ...rest } = payload;
    return this.apiHandler.get<Blob>(
      `/companies/${company_id}/modules/${module_code}/reports/ir-retention-certificate/pdf`,
      {
        params: cleanParams(rest),
        responseType: "blob",
      },
    );
  }

  public async downloadTravelExpensesTimelinePdf(
    payload: DownloadTravelExpensesTimelinePdfRequest,
  ): Promise<Blob> {
    const { company_id, module_code, ...rest } = payload;
    return this.apiHandler.get<Blob>(
      `/companies/${company_id}/modules/${module_code}/reports/travel-expenses-timeline/pdf`,
      {
        params: cleanParams(rest),
        responseType: "blob",
      },
    );
  }

  public async downloadJudicialSeizuresPdf(
    payload: DownloadGarnishmentPdfRequest,
  ): Promise<Blob> {
    const { company_id, module_code, ...rest } = payload;
    return this.apiHandler.get<Blob>(
      `/companies/${company_id}/modules/${module_code}/reports/judicial-seizures/pdf`,
      {
        params: cleanParams(rest),
        responseType: "blob",
      },
    );
  }

  public async downloadChildSupportGarnishmentsPdf(
    payload: DownloadGarnishmentPdfRequest,
  ): Promise<Blob> {
    const { company_id, module_code, ...rest } = payload;
    return this.apiHandler.get<Blob>(
      `/companies/${company_id}/modules/${module_code}/reports/child-support-garnishments/pdf`,
      {
        params: cleanParams(rest),
        responseType: "blob",
      },
    );
  }
}
