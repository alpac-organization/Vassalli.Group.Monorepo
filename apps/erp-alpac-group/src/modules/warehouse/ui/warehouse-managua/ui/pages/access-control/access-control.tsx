import { m } from "framer-motion";
import { useCallback, useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import { Modal } from "@alpac/design-system";
import { AccessControlHeader } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/access-control/components/access-control-header/access-control-header";
import { AccessControlStats } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/access-control/components/access-control-stats/access-control-stats";
import { AccessControlActions } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/access-control/components/access-control-actions/access-control-actions";
import { AccessControlFiltersBar } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/access-control/components/access-control-filters/access-control-filters";
import { MovementsQueue } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/access-control/components/movements-queue/movements-queue";
import { MovementDetailModal } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/access-control/components/movements-queue/components/movement-detail-modal/movement-detail-modal";
import { GenerateExitModal } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/access-control/components/generate-exit-modal/generate-exit-modal";
import type { GenerateExitFormValues } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/access-control/components/generate-exit-modal/types/generate-exit-modal.types";
import { GateEntryModal } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/access-control/components/gate-entry-modal/gate-entry-modal";
import type { GateEntryFormValues } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/access-control/components/gate-entry-modal/types/gate-entry-modal.types";
import type { AccessControlFilters } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/access-control/types/movement.types";
import type { MovementDetailFormValues } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/access-control/components/movements-queue/components/movement-detail-modal/types/movement-detail.types";
import { getAccessControlMetrics } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/access-control/utils/filter-movements";
import {
  toApiDate,
  mapGateEntryToCreateRequest,
} from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/access-control/utils/mapping-access-control";
import {
  parseAdditionalData,
} from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/access-control/components/movements-queue/components/movement-detail-modal/utils/mapMovementDetail";
import { useAccessControl } from "@app/modules/warehouse/ui/hooks/warehouse-managua/useAccessControl";
import { useUserStore } from "@app/shared/stores/useUserStore";
import type { GetAccessControlRequest } from "@app/modules/warehouse/domain/ApiContract/Requests/warehouse-requests/warehouse-managua/access-control/get-access-control";
import type {
  DucatNumberUpdateItem,
  UpdateReceptionEntranceRequest,
} from "@app/modules/warehouse/domain/ApiContract/Requests/warehouse-requests/warehouse-managua/access-control/update-access-control";
import type { ReceptionEntranceListItem } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/access-control/get-access-control";
import { Loader } from "@app/shared/components/loaders/loader";
import { ConfirmModal } from "@app/shared/components/confirm-modal/confirm-modal";
import type { ConfirmActionType } from "@app/shared/components/confirm-modal/confirm-modal.types";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import { useMappedError } from "@app/shared/hooks/useMappedError";
import { useQueryClient } from "@tanstack/react-query";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import { DocumentEnum, type DocumentType } from "@app/core/enums/document.enum";
import { normalizeTransportUnitValue } from "@app/modules/warehouse/domain/enums/warehouse-managua/transport-unit";
import type { Path } from "react-hook-form";

const PAGE_SIZE = 10;
const EMPTY_FILTERS: AccessControlFilters = {
  date: "",
  document_number: "",
  document_type: "",
  vehicle_plate_number: "",
  container_number: "",
  reception_code: "",
};

const UPDATABLE_FIELDS = new Set<Path<MovementDetailFormValues>>([
  "document_type",
  "plate_number",
  "trailer_chassis",
  "container_plate_number",
  "container_chassis_number",
  "driver_name",
  "driver_license",
  "transport_company",
  "seal_number",
  "country_of_origin",
  "custom_branch",
  "customs_decaration_number",
  "container_number",
  "transport_unit",
]);

const EMPTY_GUID = "00000000-0000-0000-0000-000000000000";

export function AccessControlPage() {
  const queryClient = useQueryClient();
  const { companyId, moduleCode } = useUserStore();
  const { getMappedError } = useMappedError();
  const {
    handleRequestError,
    handleRequestSuccess,
    AlertComponent,
  } = useAlertState();
  const [pageNumber, setPageNumber] = useState(1);
  const [appliedFilters, setAppliedFilters] =
    useState<AccessControlFilters>(EMPTY_FILTERS);
  const [isGateEntryOpen, setIsGateEntryOpen] = useState(false);
  const [selectedReceptionId, setSelectedReceptionId] = useState<string | null>(
    null,
  );
  const [exitReception, setExitReception] = useState<ReceptionEntranceListItem | null>(null);
  const [deleteReception, setDeleteReception] = useState<ReceptionEntranceListItem | null>(null);
  const [isDeletingReception, setIsDeletingReception] = useState(false);

  const payloadAccessControl = useMemo<GetAccessControlRequest>(() => {
    const date = (appliedFilters.date ?? "").trim();
    const plateNumber = (appliedFilters.vehicle_plate_number ?? "").trim();
    const containerNumber = (appliedFilters.container_number ?? "").trim();
    const docNumber = (appliedFilters.document_number ?? "").trim();
    const receptionCode = (appliedFilters.reception_code ?? "").trim();

    let docTypeNumber: number | undefined = undefined;
    if (appliedFilters.document_type) {
      const parsedNum = Number(appliedFilters.document_type);
      if (!Number.isNaN(parsedNum)) {
        docTypeNumber = parsedNum;
      } else if (
        String(appliedFilters.document_type).toUpperCase().includes("DUCA")
      ) {
        docTypeNumber = Number(DocumentEnum.DUCA.value);
      } else if (
        String(appliedFilters.document_type).toUpperCase().includes("CUSTOM")
      ) {
        docTypeNumber = Number(DocumentEnum.CustomsDeclaration.value);
      }
    }

    const hasFilter = Boolean(
      date ||
      plateNumber ||
      containerNumber ||
      docNumber ||
      receptionCode ||
      docTypeNumber !== undefined,
    );

    return {
      company_id: companyId,
      module_code: moduleCode,
      only_day: !hasFilter,
      date: date || undefined,
      plate_number: plateNumber || undefined,
      container_number: containerNumber || undefined,
      contaniner_number: containerNumber || undefined,
      document_type: docTypeNumber,
      document_number: docNumber || undefined,
      reception_code: receptionCode || undefined,
      page_number: pageNumber,
      page_size: PAGE_SIZE,
    };
  }, [companyId, moduleCode, appliedFilters, pageNumber]);

  const detailReceptionId =
    selectedReceptionId ??
    exitReception?.reception_entrance_id ??
    exitReception?.id ??
    null;

  const detailPayload = useMemo(
    () =>
      detailReceptionId
        ? {
            company_id: companyId,
            module_code: moduleCode,
            reception_id: detailReceptionId,
            reception_entrance_id: detailReceptionId,
          }
        : null,
    [companyId, moduleCode, detailReceptionId],
  );

  const {
    GetAccessControl,
    GetAccessControlDetail,
    CreateAccessControl,
    UpdateAccessControl,
    DeleteAccessControl,
    GenerateExitAccessControl,
  } = useAccessControl({
    payloadAccessControl,
    detailPayload,
  });

  const { data: accessControl, isLoading, isFetching, refetch: refetchAccessControl } = GetAccessControl;

  useEffect(() => {
    refetchAccessControl();
  }, [appliedFilters, pageNumber, refetchAccessControl]);

  const {
    data: detail,
    isLoading: isDetailLoading,
    isFetching: isDetailFetching,
  } = GetAccessControlDetail;

  const movements = useMemo(() => {
    return (accessControl?.data ?? []).map((item) => ({
      ...item,
      id: item.id || item.reception_entrance_id,
    }));
  }, [accessControl?.data]);

  const totalRecords = accessControl?.total ?? accessControl?.total_count ?? 0;

  const metrics = useMemo(
    () => getAccessControlMetrics(accessControl?.stats, totalRecords),
    [accessControl?.stats, totalRecords],
  );

  const handleApplyFilters = useCallback((filters: AccessControlFilters) => {
    setAppliedFilters({
      date: (filters.date ?? "").trim(),
      document_number: (filters.document_number ?? "").trim(),
      document_type: (filters.document_type ?? "").trim(),
      vehicle_plate_number: (
        filters.vehicle_plate_number ??
        filters.plate_number ??
        ""
      ).trim(),
      container_number: (filters.container_number ?? "").trim(),
      reception_code: (filters.reception_code ?? "").trim(),
    });
    queryClient.invalidateQueries({ queryKey: ["access-control"] });
    setPageNumber(1);
  }, [queryClient]);

  const handleClearFilters = useCallback(() => {
    setAppliedFilters(EMPTY_FILTERS);
    setPageNumber(1);
  }, []);

  const handlePageChange = useCallback((page: number) => {
    setPageNumber(page);
  }, []);

  const handleDetailClick = useCallback((item: ReceptionEntranceListItem) => {
    setSelectedReceptionId(item.reception_entrance_id || item.id || null);
  }, []);

  const handleExitClick = useCallback((item: ReceptionEntranceListItem) => {
    setExitReception(item);
  }, []);

  const handleCloseExit = useCallback(() => {
    setExitReception(null);
  }, []);

  const handleGenerateExit = useCallback(
    async (data: GenerateExitFormValues) => {
      if (!exitReception) return;
      const receptionId =
        exitReception.reception_entrance_id || exitReception.id;
      if (!receptionId) return;

      const transportUnit = normalizeTransportUnitValue(
        detail?.reception_transport_entrance_information?.transport_unit,
      );
      const isContainerUnit = transportUnit === 1 || transportUnit === 3;

      if (isContainerUnit && !data.exit_vehicle && !data.exit_container) {
        handleRequestError(
          "Debe seleccionar al menos una salida (vehículo o contenedor).",
        );
        return;
      }

      const exitTarget = isContainerUnit
        ? data.exit_vehicle && data.exit_container
          ? "Both"
          : data.exit_container
            ? "Container"
            : "Vehicle"
        : "Vehicle";

      const exitDate = data.specifyDateTime ? toApiDate(data.exitDate) : "";
      const exitTime =
        data.specifyDateTime && data.exitTime
          ? (dayjs.isDayjs(data.exitTime)
              ? data.exitTime
              : dayjs(String(data.exitTime))
            )
              .second(0)
              .format("HH:mm:ss")
          : "";
      const exitAt =
        exitDate && exitTime ? `${exitDate}T${exitTime}` : undefined;

      try {
        await GenerateExitAccessControl.mutateAsync({
          company_id: companyId,
          module_code: moduleCode,
          reception_id: receptionId,
          reception_entrance_id: receptionId,
          exit_target: exitTarget,
          exit_at: exitAt,
        });
        handleRequestSuccess("Salida registrada exitosamente");
      } catch (error) {
        const mappedError = getMappedError(error as ApiErrorResponse);
        handleRequestError(
          mappedError?.description || "Error al registrar la salida",
        );
      } finally {
        setExitReception(null);
      }
    },
    [
      exitReception,
      detail,
      GenerateExitAccessControl,
      companyId,
      moduleCode,
      handleRequestSuccess,
      handleRequestError,
      getMappedError,
    ],
  );

  const handleDeleteClick = useCallback((item: ReceptionEntranceListItem) => {
    setDeleteReception(item);
  }, []);

  const handleCloseDelete = useCallback(() => {
    if (isDeletingReception) return;
    setDeleteReception(null);
  }, [isDeletingReception]);

  const handleConfirmDelete = useCallback(
    async (_type: ConfirmActionType) => {
      const receptionId =
        deleteReception?.reception_entrance_id || deleteReception?.id;
      if (!receptionId) return;

      setIsDeletingReception(true);
      try {
        await DeleteAccessControl.mutateAsync({
          company_id: companyId,
          module_code: moduleCode,
          reception_entrance_id: receptionId,
        });
        handleRequestSuccess("Recepción eliminada exitosamente");
        setDeleteReception(null);
        setPageNumber(1);
      } catch (error) {
        const mappedError = getMappedError(error as ApiErrorResponse);
        handleRequestError(
          mappedError?.description || "Error al eliminar la recepción",
        );
      } finally {
        setIsDeletingReception(false);
      }
    },
    [
      deleteReception,
      DeleteAccessControl,
      companyId,
      moduleCode,
      handleRequestSuccess,
      handleRequestError,
      getMappedError,
    ],
  );


  const handleEvidenceUpdate = useCallback(
    async (toAdd: string[], toDelete: string[]) => {
      if (!selectedReceptionId) return;

      const parsedAdditional = parseAdditionalData(detail?.additional_data);
      const evidenceList = parsedAdditional?.evidence_urls ?? [];
      const uuidRegex =
        /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

      const evidenceIdsToDelete: string[] = toDelete
        .map((urlOrId) => {
          if (uuidRegex.test(urlOrId)) {
            return urlOrId;
          }
          const found = evidenceList.find(
            (e) => (e.image_url ?? e.document_url) === urlOrId,
          );
          return found?.image_id ?? found?.document_id ?? null;
        })
        .filter((id): id is string => Boolean(id));

      const payload: UpdateReceptionEntranceRequest = {
        company_id: companyId,
        module_code: moduleCode,
        reception_id: selectedReceptionId,
        reception_entrance_id: selectedReceptionId,
        evidence_base64: toAdd.length > 0 ? toAdd : undefined,
        evidence_ids_to_delete:
          evidenceIdsToDelete.length > 0 ? evidenceIdsToDelete : undefined,
      };

      try {
        await UpdateAccessControl.mutateAsync(payload);
        handleRequestSuccess("Evidencia actualizada exitosamente");
        GetAccessControlDetail.refetch();
      } catch (error) {
        const mappedError = getMappedError(error as ApiErrorResponse);
        handleRequestError(
          mappedError?.description || "Error al actualizar la evidencia",
        );
        throw error;
      }
    },
    [
      selectedReceptionId,
      detail?.additional_data,
      UpdateAccessControl,
      companyId,
      moduleCode,
      handleRequestSuccess,
      handleRequestError,
      getMappedError,
      GetAccessControlDetail,
    ],
  );

  const handleFieldUpdate = useCallback(
    async (name: Path<MovementDetailFormValues>, value: string) => {
      if (!selectedReceptionId) {
        handleRequestError("No se pudo actualizar el registro.");
        throw new Error("Missing context");
      }

      if (!UPDATABLE_FIELDS.has(name)) return;

      const payload: UpdateReceptionEntranceRequest = {
        company_id: companyId,
        module_code: moduleCode,
        reception_id: selectedReceptionId,
        reception_entrance_id: selectedReceptionId,
      };

      switch (name) {
        case "plate_number":
          payload.reception_transport_information = {
            vehicle_plate_number: value.trim(),
          };
          break;
        case "trailer_chassis":
          payload.reception_transport_information = {
            vehicle_chassis_number: value.trim() || null,
          };
          break;
        case "container_plate_number":
          payload.reception_transport_information = {
            container_plate_number: value.trim() || null,
          };
          break;
        case "container_chassis_number":
          payload.reception_transport_information = {
            container_chassis_number: value.trim() || null,
          };
          break;
        case "driver_name":
          payload.reception_transport_information = {
            driver_name: value.trim(),
          };
          break;
        case "driver_license":
          payload.reception_transport_information = {
            driver_license: value.trim(),
          };
          break;
        case "transport_company":
          payload.reception_transport_information = {
            transport_company: value.trim() || null,
          };
          break;
        case "transport_unit":
          payload.reception_transport_information = {
            transport_unit: value.trim()
              ? (!isNaN(Number(value)) ? Number(value) : value.trim())
              : undefined,
          };
          break;

        case "seal_number":
          payload.general_information = {
            seal_number: value.trim(),
          };
          break;
        case "country_of_origin":
          payload.general_information = {
            country_origin: value.trim(),
          };
          break;
        case "container_number":
          payload.general_information = {
            container_number: value.trim(),
          };
          break;
        case "custom_branch":
          payload.general_information = {
            custom_branch_id: value.trim(),
          };
          break;
        case "document_type": {
          const isDucaVal =
            value === "DUCA" ||
            value === "3" ||
            Number(value) === 3 ||
            value.toUpperCase().includes("DUCA");

          payload.general_information = {
            document_type: isDucaVal ? "DUCA" : "CustomsDeclaration",
          };
          break;
        }
        case "customs_decaration_number":
          payload.general_information = {
            customs_declaration_number: value.trim(),
            document_type: "CustomsDeclaration",
          };
          break;

        default:
          return;
      }

      try {
        await UpdateAccessControl.mutateAsync(payload);
        handleRequestSuccess("Campo actualizado exitosamente");
        GetAccessControlDetail.refetch();
        GetAccessControl.refetch();
      } catch (error) {
        const mappedError = getMappedError(error as ApiErrorResponse);
        handleRequestError(
          mappedError?.description || "Error al actualizar el registro",
        );
        throw error;
      }
    },
    [
      selectedReceptionId,
      UpdateAccessControl,
      GetAccessControlDetail,
      GetAccessControl,
      companyId,
      moduleCode,
      handleRequestError,
      handleRequestSuccess,
      getMappedError,
    ],
  );

  const handleDucatUpdate = useCallback(
    async (ducatId: string, ducatNumber: string) => {
      if (!selectedReceptionId) {
        handleRequestError("No se pudo actualizar la DUCA.");
        throw new Error("Missing context");
      }

      const parsed = parseAdditionalData(detail?.additional_data);
      const ducaDocs = (parsed?.document_numbers ?? []).filter(
        (d) =>
          Number(d.document_type) === Number(DocumentEnum.DUCA.value) ||
          d.document_type === 1 ||
          String(d.document_type) === "1" ||
          String(d.document_type).toUpperCase().includes("DUCA") ||
          d.document_type === 3 ||
          String(d.document_type) === "3",
      );

      const ducatNumbersPayload: DucatNumberUpdateItem[] = ducaDocs.map((d) => {
        const orderId = d.operational_order_id || d.document_id || ducatId;
        const isTarget =
          d.document_id === ducatId ||
          d.operational_order_id === ducatId ||
          orderId === ducatId;
        return {
          operational_order_id: orderId,
          document_number: isTarget ? ducatNumber.trim() : d.document_numbers,
        };
      });

      if (ducatNumbersPayload.length === 0) {
        ducatNumbersPayload.push({
          operational_order_id: ducatId,
          document_number: ducatNumber.trim(),
        });
      }

      try {
        await UpdateAccessControl.mutateAsync({
          company_id: companyId,
          module_code: moduleCode,
          reception_id: selectedReceptionId,
          reception_entrance_id: selectedReceptionId,
          general_information: {
            document_type: "DUCA",
            ducat_numbers: ducatNumbersPayload,
          },
        });

        handleRequestSuccess("DUCA actualizada exitosamente");
        GetAccessControlDetail.refetch();
        GetAccessControl.refetch();
      } catch (error) {
        const mappedError = getMappedError(error as ApiErrorResponse);
        handleRequestError(
          mappedError?.description || "Error al actualizar la DUCA",
        );
        throw error;
      }
    },
    [
      selectedReceptionId,
      detail,
      UpdateAccessControl,
      GetAccessControlDetail,
      GetAccessControl,
      companyId,
      moduleCode,
      handleRequestError,
      handleRequestSuccess,
      getMappedError,
    ],
  );

  const handleAddDucats = useCallback(
    async (ducatNumbers: string[]) => {
      if (!selectedReceptionId) {
        handleRequestError("No se pudo agregar la DUCA.");
        throw new Error("Missing context");
      }

      const parsed = parseAdditionalData(detail?.additional_data);
      const ducaDocs = (parsed?.document_numbers ?? []).filter(
        (d) =>
          Number(d.document_type) === Number(DocumentEnum.DUCA.value) ||
          d.document_type === 1 ||
          String(d.document_type) === "1" ||
          String(d.document_type).toUpperCase().includes("DUCA") ||
          d.document_type === 3 ||
          String(d.document_type) === "3",
      );

      const cleanNewDucats = ducatNumbers.map((d) => d.trim()).filter(Boolean);
      if (cleanNewDucats.length === 0) return;

      const ducatNumbersPayload: DucatNumberUpdateItem[] = ducaDocs.map((d) => ({
        operational_order_id: d.operational_order_id || d.document_id || "",
        document_number: d.document_numbers,
      }));

      const emptyDoc = ducatNumbersPayload.find((d) => !d.document_number.trim());
      if (emptyDoc) {
        emptyDoc.document_number = cleanNewDucats[0];
      } else {
        // Una DUCA nueva no está asociada a una orden operativa todavía; el BK
        // espera Guid.Empty para estos casos.
        ducatNumbersPayload.push({
          operational_order_id: EMPTY_GUID,
          document_number: cleanNewDucats[0],
        });
      }

      try {
        await UpdateAccessControl.mutateAsync({
          company_id: companyId,
          module_code: moduleCode,
          reception_id: selectedReceptionId,
          reception_entrance_id: selectedReceptionId,
          general_information: {
            document_type: "DUCA",
            ducat_numbers: ducatNumbersPayload,
          },
        });
        handleRequestSuccess("DUCA agregada exitosamente");
        GetAccessControlDetail.refetch();
        GetAccessControl.refetch();
      } catch (error) {
        const mappedError = getMappedError(error as ApiErrorResponse);
        handleRequestError(
          mappedError?.description || "Error al agregar la DUCA",
        );
        throw error;
      }
    },
    [
      selectedReceptionId,
      detail,
      companyId,
      moduleCode,
      UpdateAccessControl,
      GetAccessControlDetail,
      GetAccessControl,
      handleRequestError,
      handleRequestSuccess,
      getMappedError,
    ],
  );

  const handleOpenGateEntry = useCallback(() => {
    setIsGateEntryOpen(true);
  }, []);

  const handleCloseGateEntry = useCallback(() => {
    setIsGateEntryOpen(false);
  }, []);

  const handleGateEntrySubmit = useCallback(
    (data: GateEntryFormValues, documentType: DocumentType) => {
      if (!data.transportUnitId.trim()) {
        handleRequestError("Debe seleccionar una unidad de transporte.");
        return;
      }

      const createPayload = mapGateEntryToCreateRequest(
        data,
        documentType,
        companyId,
        moduleCode,
      );

      CreateAccessControl.mutate(createPayload, {
        onSuccess: () => {
          setIsGateEntryOpen(false);
          setPageNumber(1);
          handleRequestSuccess("Entrada registrada exitosamente");
        },
        onError: (error) => {
          const mappedError = getMappedError(error as ApiErrorResponse);
          handleRequestError(
            mappedError?.description || "Error al registrar la entrada",
          );
        },
      });
    },
    [
      companyId,
      moduleCode,
      CreateAccessControl,
      handleRequestError,
      handleRequestSuccess,
      getMappedError,
    ],
  );

  return (
    <m.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col gap-4 sm:gap-6 min-w-0 w-full"
    >
      {isLoading && <Loader title="Cargando control de acceso..." />}

<AccessControlHeader
          onGiveEntry={handleOpenGateEntry}
        />

      <AccessControlStats metrics={metrics} />

      {/* <AccessControlActions onGiveEntry={handleOpenGateEntry} /> */}

      <AccessControlFiltersBar
        onApply={handleApplyFilters}
        onClear={handleClearFilters}
        defaultValues={appliedFilters}
      />

      <MovementsQueue
        data={movements}
        currentPage={accessControl?.page_number ?? pageNumber}
        totalRecords={totalRecords}
        pageSize={accessControl?.page_size ?? PAGE_SIZE}
        onPageChange={handlePageChange}
        isFetching={isFetching}
        onDetailClick={handleDetailClick}
        onExitClick={handleExitClick}
        onDeleteClick={handleDeleteClick}
      />

      <Modal
        isOpen={Boolean(exitReception)}
        onClose={handleCloseExit}
        variant="info"
        size="lg"
        title="Generar salida de movimiento"
      >
        <div className="flex flex-col gap-4 min-w-0 p-4">
          <p className="text-slate-600 dark:text-slate-300 text-center">
            ¿Está seguro que desea dar salida al registro{" "}
            <span className="font-bold">
              {exitReception?.reception_code
                ? `con código ${exitReception.reception_code}`
                : exitReception?.vehicle_plate_number
                ? `con placa ${exitReception.vehicle_plate_number}`
                : exitReception?.container_number
                ? `con contenedor ${exitReception.container_number}`
                : ""}
            </span>
            ?
          </p>
          <GenerateExitModal
            onClose={handleCloseExit}
            onSubmit={handleGenerateExit}
            isSubmitting={GenerateExitAccessControl.isPending}
            transportUnit={
              detail?.reception_transport_entrance_information?.transport_unit
            }
            entryDate={
              detail?.created_at
                ? detail.created_at.slice(0, 10)
                : undefined
            }
            entryTime={
              detail?.created_at
                ? detail.created_at.slice(11, 19)
                : undefined
            }
          />
        </div>
      </Modal>

      <MovementDetailModal
        isOpen={Boolean(selectedReceptionId)}
        receptionId={selectedReceptionId}
        detail={detail}
        isLoading={isDetailLoading || isDetailFetching}
        onClose={() => setSelectedReceptionId(null)}
        onFieldUpdate={handleFieldUpdate}
        onDucatUpdate={handleDucatUpdate}
        onDucatAdd={handleAddDucats}
        onEvidenceUpdate={handleEvidenceUpdate}
      />

      <GateEntryModal
        isOpen={isGateEntryOpen}
        onClose={handleCloseGateEntry}
        onSubmit={handleGateEntrySubmit}
        isSubmitting={CreateAccessControl.isPending}
      />

      <ConfirmModal
        isOpen={Boolean(deleteReception)}
        type="DELETE"
        title={`¿Está seguro que desea eliminar la recepción${
          deleteReception?.reception_code
            ? ` con código ${deleteReception.reception_code}`
            : deleteReception?.vehicle_plate_number
              ? ` con placa ${deleteReception.vehicle_plate_number}`
              : ""
        }? Esta acción no se puede deshacer.`}
        buttonActionLabel="Eliminar"
        buttonActionClass="bg-red-600! hover:bg-red-500! dark:bg-red-900! dark:hover:bg-red-800! text-white!"
        isLoading={isDeletingReception}
        onClose={handleCloseDelete}
        handleFinalAction={handleConfirmDelete}
      />

      {AlertComponent}
    </m.div>
  );
}
