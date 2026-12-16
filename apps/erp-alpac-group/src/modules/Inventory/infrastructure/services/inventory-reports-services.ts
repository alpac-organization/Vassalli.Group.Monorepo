import { cleanParams } from "@app/shared/utils/object.utils";

import type { IHttpHandler } from "@app/core/ports";
import type {
   IInventoryReportsServices,
   StockDailyReportType,
   EquipmentReportType,
   PeriodInventoryReportType,
   PhysicalCountListType,
   PhysicalCountCreateType,
   PhysicalCountLinesType,
   PhysicalCountPdfType,
   PhysicalCountDeleteType,
   UpdatePhysicalCountLinesType,
   InventoryMovementReportType,
   KardexReportType,
} from "@app/modules/Inventory/application/interfaces/services/IInventoryReportsServices";
import type { StockDailyReport } from "@app/modules/Inventory/domain/api-contract/responses/stock-daily-report.response";
import type { OutputLineEquipmentReport } from "@app/modules/Inventory/domain/api-contract/responses/output-line-equipment-report.response";
import type { OutputDetailByEquipmentReport } from "@app/modules/Inventory/domain/api-contract/responses/output-detail-by-equipment-report.response";
import type { OutputConsolidatedByEquipmentReport } from "@app/modules/Inventory/domain/api-contract/responses/output-consolidated-by-equipment-report.response";
import type { PeriodInventoryReport } from "@app/modules/Inventory/domain/api-contract/responses/period-inventory-report.response";
import type { InventoryMovementReport } from "@app/modules/Inventory/domain/api-contract/responses/inventory-movement-report.response";
import type { InventoryTurnoverReportItem } from "@app/modules/Inventory/domain/api-contract/responses/inventory-turnover-report.response";
import type {
   CreatePhysicalCountResponse,
   PhysicalCountListItem,
   PhysicalCountLinesPage,
} from "@app/modules/Inventory/domain/api-contract/responses/physical-count.response";

export class InventoryReportsServices implements IInventoryReportsServices {
   private readonly httpClient: IHttpHandler;

   constructor(httpClient: IHttpHandler) {
      this.httpClient = httpClient;
   }

   async GetStockDailyReport(payload: StockDailyReportType): Promise<StockDailyReport> {
      const { company_id, module_code, ...rest } = payload;

      return this.httpClient.get<StockDailyReport>(
         `/companies/${company_id}/modules/${module_code}/reports/stock-daily`,
         {
            params: cleanParams(rest),
            paramsSerializer: { indexes: null },
         },
      );
   }

   async GetPeriodInventoryReport(payload: PeriodInventoryReportType): Promise<PeriodInventoryReport> {
      const { company_id, module_code, ...rest } = payload;

      return this.httpClient.get<PeriodInventoryReport>(
         `/companies/${company_id}/modules/${module_code}/reports/inventory-period`,
         {
            params: cleanParams(rest),
            paramsSerializer: { indexes: null },
         },
      );
   }

   async GetPhysicalCounts(payload: PhysicalCountListType): Promise<PhysicalCountListItem[]> {
      const { company_id, module_code } = payload;

      return this.httpClient.get<PhysicalCountListItem[]>(
         `/companies/${company_id}/modules/${module_code}/reports/physical-counts`,
      );
   }

   async CreatePhysicalCount(payload: PhysicalCountCreateType): Promise<CreatePhysicalCountResponse> {
      const { company_id, module_code, count_type, notes } = payload;

      return this.httpClient.post<CreatePhysicalCountResponse>(
         `/companies/${company_id}/modules/${module_code}/reports/physical-counts`,
         {
            count_type: count_type ?? "Routine",
            notes: notes?.trim() || undefined,
         },
      );
   }

   async GetPhysicalCountLines(payload: PhysicalCountLinesType): Promise<PhysicalCountLinesPage> {
      const { company_id, module_code, physical_count_id, ...rest } = payload;

      return this.httpClient.get<PhysicalCountLinesPage>(
         `/companies/${company_id}/modules/${module_code}/reports/physical-counts/${physical_count_id}/lines`,
         {
            params: cleanParams(rest),
            paramsSerializer: { indexes: null },
         },
      );
   }

   async GetPhysicalCountPdf(payload: PhysicalCountPdfType): Promise<Blob> {
      const { company_id, module_code, physical_count_id } = payload;

      return this.httpClient.get<Blob>(
         `/companies/${company_id}/modules/${module_code}/reports/physical-counts/${physical_count_id}/pdf`,
         { responseType: "blob" },
      );
   }

   async CancelPhysicalCount(payload: PhysicalCountDeleteType): Promise<boolean> {
      const { company_id, module_code, physical_count_id } = payload;

      return this.httpClient.delete<boolean>(
         `/companies/${company_id}/modules/${module_code}/reports/physical-counts/${physical_count_id}`,
      );
   }

   async UpdatePhysicalCountLines(payload: UpdatePhysicalCountLinesType): Promise<void> {
      const { company_id, module_code, physical_count_id, items } = payload;

      await this.httpClient.patch<void>(
         `/companies/${company_id}/modules/${module_code}/reports/physical-counts/${physical_count_id}/lines`,
         items,
      );
   }

   async GetInventoryMovementReport(payload: InventoryMovementReportType): Promise<InventoryMovementReport> {
      const { company_id, module_code, ...rest } = payload;

      return this.httpClient.get<InventoryMovementReport>(
         `/companies/${company_id}/modules/${module_code}/reports/inventory-movements`,
         {
            params: cleanParams(rest),
         },
      );
   }

   async GetInventoryMovementReportPdf(payload: InventoryMovementReportType): Promise<Blob> {
      const { company_id, module_code, ...rest } = payload;

      return this.httpClient.get<Blob>(
         `/companies/${company_id}/modules/${module_code}/reports/inventory-movements/pdf`,
         {
            params: cleanParams(rest),
            responseType: "blob",
         },
      );
   }

   async GetInventoryTurnoverReport(payload: InventoryMovementReportType): Promise<InventoryTurnoverReportItem[]> {
      const { company_id, module_code, ...rest } = payload;

      return this.httpClient.get<InventoryTurnoverReportItem[]>(
         `/companies/${company_id}/modules/${module_code}/reports/inventory-turnover`,
         {
            params: cleanParams(rest),
         },
      );
   }

   async GetInventoryTurnoverReportPdf(payload: InventoryMovementReportType): Promise<Blob> {
      const { company_id, module_code, ...rest } = payload;

      return this.httpClient.get<Blob>(
         `/companies/${company_id}/modules/${module_code}/reports/inventory-turnover/pdf`,
         {
            params: cleanParams(rest),
            responseType: "blob",
         },
      );
   }

   async GetKardexReport(payload: KardexReportType): Promise<Blob> {
      const { company_id, module_code, ...rest } = payload;

      return this.httpClient.get<Blob>(
         `/companies/${company_id}/modules/${module_code}/reports/kardex`,
         {
            params: cleanParams(rest),
            paramsSerializer: { indexes: null },
            responseType: "blob",
         },
      );
   }

   async GetOutputsLineEquipmentReport(payload: EquipmentReportType): Promise<OutputLineEquipmentReport> {
      return this.getEquipmentReport<OutputLineEquipmentReport>(payload, "outputs-line-equipment");
   }

   async GetOutputsDetailByEquipmentReport(payload: EquipmentReportType): Promise<OutputDetailByEquipmentReport> {
      return this.getEquipmentReport<OutputDetailByEquipmentReport>(payload, "outputs-detail-by-equipment");
   }

   async GetOutputsConsolidatedByEquipmentReport(payload: EquipmentReportType): Promise<OutputConsolidatedByEquipmentReport> {
      return this.getEquipmentReport<OutputConsolidatedByEquipmentReport>(payload, "outputs-consolidated-by-equipment");
   }

   private getEquipmentReport<T>(payload: EquipmentReportType, endpoint: string): Promise<T> {
      const { company_id, module_code, ...rest } = payload;

      return this.httpClient.get<T>(
         `/companies/${company_id}/modules/${module_code}/reports/${endpoint}`,
         {
            params: cleanParams(rest),
            paramsSerializer: { indexes: null },
         },
      );
   }
}
