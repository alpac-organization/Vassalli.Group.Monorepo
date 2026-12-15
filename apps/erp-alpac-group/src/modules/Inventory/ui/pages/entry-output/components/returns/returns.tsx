import { useCallback, useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { DataTable, Pagination } from "@alpac/design-system";

import { warehouseHttpHandler } from "@app/core/adapters";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import { useCompanyStore } from "@app/shared/stores/useCompanyStore";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { InventoryReturnsServices } from "@app/modules/Inventory/infrastructure/services/inventory-returns-services";
import {
  useInventoryReturnDetail,
  useInventoryReturns,
} from "@app/modules/Inventory/ui/hooks/useInventoryReturns";
import {
  DEFAULT_RETURNS_FILTERS,
  type ReturnsFiltersValues,
} from "./returns.constants";
import { GetInventoryReturnsColumnsToTable } from "./returns.variants";
import { ReturnDetailModal } from "./return-detail-modal";
import { ReturnsSectionFilters } from "./returns-section-filters";
import { openInventoryReturnPdf } from "./reports/inventory-return-pdf/inventory-return-pdf.generate";

import type { InventoryReturnDto } from "@app/modules/Inventory/domain/api-contract/responses/inventory-returns.response";
import type { InventoryReturnResolutionType } from "@app/modules/Inventory/domain/api-contract/requests/inventory-returns.request";

const inventoryReturnsServices = new InventoryReturnsServices(warehouseHttpHandler);

export interface ReturnsProps {
  mode?: "requests" | "warehouse";
}

export const Returns = function ({ mode = "warehouse" }: ReturnsProps) {
  const { companyId, moduleCode } = useUserStore();
  const { urlImage } = useCompanyStore();
  const { AlertComponent, handleRequestSuccess, handleRequestError } = useAlertState();
  const queryClient = useQueryClient();

  const [filters, setFilters] = useState<ReturnsFiltersValues>(DEFAULT_RETURNS_FILTERS);
  const [pageNumber, setPageNumber] = useState(1);
  const [selectedReturnId, setSelectedReturnId] = useState<string | null>(null);

  const { GetInventoryReturnsQuery } = useInventoryReturns({
    company_id: companyId,
    module_code: moduleCode,
    branch_id: filters.branch_id || undefined,
    work_area_id: filters.work_area_id || undefined,
    code: filters.code || undefined,
    output_code: filters.output_code || undefined,
    reason: filters.reason || undefined,
    status: filters.status || undefined,
    page_number: pageNumber,
    page_size: 10,
  });

  const { data, isPending, isFetching } = GetInventoryReturnsQuery;

  const { GetInventoryReturnDetailQuery } = useInventoryReturnDetail(
    selectedReturnId
      ? {
          company_id: companyId,
          module_code: moduleCode,
          inventory_return_id: selectedReturnId,
        }
      : undefined,
  );

  const invalidateReturnQueries = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["inventory-returns"] }),
      queryClient.invalidateQueries({ queryKey: ["inventory-return-detail"] }),
      queryClient.invalidateQueries({ queryKey: ["inventory-entries"] }),
      queryClient.invalidateQueries({ queryKey: ["inventory-stocks"] }),
    ]);
  };

  const reviewMutation = useMutation({
    mutationFn: ({ approve, rejectionReason }: { approve: boolean; rejectionReason?: string }) =>
      inventoryReturnsServices.ReviewInventoryReturn({
        company_id: companyId,
        module_code: moduleCode,
        inventory_return_id: selectedReturnId!,
        approve,
        rejection_reason: rejectionReason,
      }),
    onSuccess: async (_, vars) => {
      await invalidateReturnQueries();
      handleRequestSuccess(
        vars.approve
          ? "Devolución aprobada correctamente."
          : "Devolución rechazada correctamente.",
      );
    },
    onError: (err) => handleRequestError(err),
  });

  const receiveMutation = useMutation({
    mutationFn: (vars: {
      actaSignedBase64?: string;
      observations?: string;
      sendToSupplierClaim?: boolean;
      rejectEntry?: boolean;
      rejectionReason?: string;
    }) =>
      inventoryReturnsServices.ReceiveInventoryReturn({
        company_id: companyId,
        module_code: moduleCode,
        inventory_return_id: selectedReturnId!,
        acta_signed_base64: vars.actaSignedBase64,
        observations: vars.observations,
        send_to_supplier_claim: vars.sendToSupplierClaim,
        reject_entry: vars.rejectEntry,
        rejection_reason: vars.rejectionReason,
      }),
    onSuccess: async (_, vars) => {
      await invalidateReturnQueries();
      handleRequestSuccess(
        vars.rejectEntry
          ? "Entrada por devolución rechazada en inventario."
          : "Producto recibido en bodega (en tránsito).",
      );
      if (vars.rejectEntry) {
        setSelectedReturnId(null);
      }
    },
    onError: (err) => handleRequestError(err),
  });

  const resolveMutation = useMutation({
    mutationFn: (vars: {
      resolutionType: InventoryReturnResolutionType;
      resolutionNotes?: string;
      creditNoteOrReceiptNumber?: string;
      rejectEntry?: boolean;
      rejectionReason?: string;
    }) =>
      inventoryReturnsServices.ResolveInventoryReturn({
        company_id: companyId,
        module_code: moduleCode,
        inventory_return_id: selectedReturnId!,
        resolution_type: vars.resolutionType,
        resolution_notes: vars.resolutionNotes,
        credit_note_or_receipt_number: vars.creditNoteOrReceiptNumber,
        reject_entry: vars.rejectEntry,
        rejection_reason: vars.rejectionReason,
      }),
    onSuccess: async (_, vars) => {
      await invalidateReturnQueries();
      handleRequestSuccess(
        vars.rejectEntry
          ? "Entrada por devolución rechazada en inventario."
          : "Devolución procesada: entrada de inventario y Kárdex generados.",
      );
      setSelectedReturnId(null);
    },
    onError: (err) => handleRequestError(err),
  });

  const handleGeneratePdf = useCallback(
    async (item: InventoryReturnDto) => {
      try {
        const detailPayload = {
          company_id: companyId,
          module_code: moduleCode,
          inventory_return_id: item.inventory_return_id,
        };
        const detail = await queryClient.fetchQuery({
          queryKey: ["inventory-return-detail", detailPayload],
          queryFn: () => inventoryReturnsServices.GetInventoryReturnDetail(detailPayload),
        });

        await openInventoryReturnPdf(detail, urlImage);
      } catch (error) {
        handleRequestError(error, "No se pudo generar el documento PDF de la devolución.");
      }
    },
    [companyId, handleRequestError, moduleCode, queryClient, urlImage],
  );

  const columns = useMemo(
    () =>
      GetInventoryReturnsColumnsToTable(
        (item) => setSelectedReturnId(item.inventory_return_id),
        mode === "warehouse"
          ? (item) => {
              void handleGeneratePdf(item);
            }
          : undefined,
      ),
    [handleGeneratePdf, mode],
  );

  const isSubmittingAction =
    reviewMutation.isPending || receiveMutation.isPending || resolveMutation.isPending;

  return (
    <div className="flex flex-col gap-5">
      <ReturnsSectionFilters
        filters={filters}
        onApply={(nextFilters) => {
          setFilters(nextFilters);
          setPageNumber(1);
        }}
        onClear={() => {
          setFilters(DEFAULT_RETURNS_FILTERS);
          setPageNumber(1);
        }}
        shortcutsDisabled={Boolean(selectedReturnId)}
      />

      <DataTable
        isLoading={isPending || isFetching}
        title="Devoluciones de inventario"
        data={data?.data ?? []}
        columns={columns}
        pagination={
          <Pagination
            pageSize={data?.page_size ?? 10}
            totalRecords={data?.total ?? 0}
            currentPage={data?.page_number ?? pageNumber}
            onPageChange={setPageNumber}
          />
        }
      />

      <ReturnDetailModal
        mode={mode}
        isOpen={Boolean(selectedReturnId)}
        onClose={() => setSelectedReturnId(null)}
        isLoading={
          GetInventoryReturnDetailQuery.isPending || GetInventoryReturnDetailQuery.isFetching
        }
        detailData={GetInventoryReturnDetailQuery.data}
        isSubmittingAction={isSubmittingAction}
        onReview={(approve, rejectionReason) =>
          reviewMutation.mutate({ approve, rejectionReason })
        }
        onReceive={(
          actaSignedBase64,
          observations,
          sendToSupplierClaim,
          rejectEntry,
          rejectionReason,
        ) =>
          receiveMutation.mutate({
            actaSignedBase64,
            observations,
            sendToSupplierClaim,
            rejectEntry,
            rejectionReason,
          })
        }
        onResolve={(
          resolutionType,
          resolutionNotes,
          creditNoteOrReceiptNumber,
          rejectEntry,
          rejectionReason,
        ) =>
          resolveMutation.mutate({
            resolutionType,
            resolutionNotes,
            creditNoteOrReceiptNumber,
            rejectEntry,
            rejectionReason,
          })
        }
      />

      {AlertComponent}
    </div>
  );
};
