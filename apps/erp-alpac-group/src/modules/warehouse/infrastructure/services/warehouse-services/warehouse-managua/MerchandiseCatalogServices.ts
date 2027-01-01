import type { IHttpHandler } from "@app/core/ports";

export type CatalogMerchandise = {
  merchandise_id: string;
  name?: string | null;
};

export type CatalogPresentation = {
  merchandise_presentation_id: string;
  name?: string | null;
};

export type MerchandiseCatalogBaseRequest = {
  company_id: string;
  module_code: string;
};

export type MerchandisePresentationsRequest =
  MerchandiseCatalogBaseRequest & {
    merchandise_id: string;
  };

export type CreateCatalogMerchandiseRequest =
  MerchandiseCatalogBaseRequest & {
    name: string;
    description: string | null;
    category: number | null;
  };

export type CreateCatalogPresentationsRequest =
  MerchandisePresentationsRequest & {
    presentations: { name: string }[];
  };

export class MerchandiseCatalogServices {
  private readonly httpHandler: IHttpHandler;

  constructor(httpHandler: IHttpHandler) {
    this.httpHandler = httpHandler;
  }

  private getBaseUrl(companyId: string, moduleCode: string): string {
    return `/companies/${companyId}/modules/${moduleCode}/merchandises`;
  }

  public async getMerchandises(
    payload: MerchandiseCatalogBaseRequest,
  ): Promise<CatalogMerchandise[]> {
    return this.httpHandler.get<CatalogMerchandise[]>(
      this.getBaseUrl(payload.company_id, payload.module_code),
    );
  }

  public async getPresentations(
    payload: MerchandisePresentationsRequest,
  ): Promise<CatalogPresentation[]> {
    return this.httpHandler.get<CatalogPresentation[]>(
      `${this.getBaseUrl(payload.company_id, payload.module_code)}/${payload.merchandise_id}/presentations`,
    );
  }

  public async createMerchandise(
    payload: CreateCatalogMerchandiseRequest,
  ): Promise<{ merchandise_id: string }> {
    const { company_id, module_code, ...body } = payload;
    return this.httpHandler.post<{ merchandise_id: string }>(
      this.getBaseUrl(company_id, module_code),
      body,
    );
  }

  public async createPresentations(
    payload: CreateCatalogPresentationsRequest,
  ): Promise<unknown> {
    const { company_id, module_code, merchandise_id, ...body } = payload;
    return this.httpHandler.post(
      `${this.getBaseUrl(company_id, module_code)}/${merchandise_id}/presentations`,
      body,
    );
  }
}
