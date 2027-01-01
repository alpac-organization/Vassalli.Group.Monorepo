import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Badges, Button, Modal } from "@alpac/design-system";
import dayjs from "dayjs";
import {
  AlertTriangle,
  Calendar,
  ChevronDown,
  FileText,
  Package,
  Pencil,
  Plus,
  Send,
  UserRound,
  XIcon,
} from "lucide-react";
import { DetailField } from "@app/shared/components/detail-field/detail-field";
import { Loader } from "@app/shared/components/loaders/loader";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useWarehouse } from "@app/modules/warehouse/ui/hooks/useWarehouse";
import { useEquipment } from "@app/modules/warehouse/ui/hooks/warehouse-managua/useEquipment";
import { useWarehouseAssignment } from "@app/modules/warehouse/ui/hooks/warehouse-managua/useAssignment";
import { useOperationalOrders } from "@app/modules/warehouse/ui/hooks/warehouse-managua/useOperationalOrders";
import type {
  AssignmentMerchandiseDetailsDto,
  AssignmentOperationalDetailsDto,
  ReceptionAssignmentShortcutDto,
} from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/warehouse-assignment/get-assignment-details";
import { parseOperationalOrderAdditionalData } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/operational-orders/get-operational-order-detail-response";
import { GeneralInformationSection } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/ongoing-operations/components/operational-order-detail-modal/components/general-information-section";
import { ReceptionInformationSection } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/ongoing-operations/components/operational-order-detail-modal/components/reception-information-section";
import { TransportInformationSection } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/ongoing-operations/components/operational-order-detail-modal/components/transport-information-section";
import { EvidenceInformationSection } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/ongoing-operations/components/operational-order-detail-modal/components/evidence-information-section";
import { mapEvidenceImages } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/ongoing-operations/components/operational-order-detail-modal/utils/operational-order-detail.utils";
import {
  canSendDetailToUnloading,
  getAssignmentStatusBadgeProps,
} from "@app/modules/warehouse/ui/warehouse-managua/ui/utils/assignment.utils";
import { SECTION_TITLE_CLASS_NAME as sectionTitleClassName } from "@app/shared/constants";
import { MerchandiseEditForm } from "@app/modules/warehouse/ui/warehouse-managua/ui/components/merchandise-edit-form/merchandise-edit-form";
import { ReceptionAssignmentsSection } from "./reception-assignments-section";
import type { MerchandiseChanges, ApplyConfigRequest } from "@app/modules/warehouse/ui/warehouse-managua/ui/components/merchandise-edit-form/merchandise-edit-form";
import { AssignmentOperationalStatus } from "@app/modules/warehouse/domain/enums/warehouse-managua/assignment-enums";
import {
  getCollaboratorRoleLabel,
  getMachineryTypeLabel,
  getMerchandiseCategoryLabel,
  getMerchandiseTypeLabel,
  labelOf,
  mapChangesToNewAssignmentMerchandiseBody,
  mapChangesToUpdateMerchandiseBody,
  parseOutsourcedResources,
} from "@app/modules/warehouse/ui/warehouse-managua/ui/utils/assignment-merchandise.utils";

interface AssignmentDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  operationalOrderId: string | null;
  assignmentId: string | null;
  onSendToUnloading?: (assignment: AssignmentOperationalDetailsDto) => void;
  isSendingToUnloading?: boolean;
  onNavigateToAssignment?: (
    operationalOrderId: string,
    assignmentId: string,
  ) => void;
  primaryActionLabel?: string;
  onPrimaryAction?: (assignment: AssignmentOperationalDetailsDto) => void;
  isPrimaryActionLoading?: boolean;
}

function MerchandiseCard({
  item,
  index,
  isOpen,
  onToggle,
}: {
  item: AssignmentMerchandiseDetailsDto;
  index: number;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const statusBadge = getAssignmentStatusBadgeProps(item.status);
  const curve = "pointer-events-none absolute top-full hidden size-3";

  return (
    <div className={`relative flex h-full ${isOpen ? "z-10" : ""}`}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className={`flex min-h-[4.5rem] h-full w-full items-center justify-between gap-2 border-0 p-3 text-left outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-alpac-primary-500/60 ${
          isOpen
            ? "rounded-t-xl bg-(--tab-bg)"
            : "rounded-xl bg-slate-100/80 hover:bg-slate-200/80 dark:bg-slate-800/60 dark:hover:bg-slate-700/60"
        }`}
      >
        <div className="flex w-full min-w-0 flex-col gap-1.5">
          <div className="flex w-full items-start justify-between gap-2">
            <span
              title={item.merchandise_name || undefined}
              className="line-clamp-2 min-w-0 flex-1 break-words text-sm font-semibold leading-snug text-slate-800 dark:text-slate-100"
            >
              {item.merchandise_name || "Mercadería sin especificar"}
            </span>
            <ChevronDown
              className={`mt-0.5 h-4 w-4 shrink-0 text-slate-500 transition-transform duration-300 ${
                isOpen ? "rotate-180" : "rotate-0"
              }`}
            />
          </div>
          <div className="flex w-full items-center justify-between gap-2">
            {item.merchandise_presentation_name ? (
              <span
                title={item.merchandise_presentation_name}
                className="min-w-0 flex-1 truncate text-xs text-slate-500 dark:text-slate-400"
              >
                {item.merchandise_presentation_name}
              </span>
            ) : (
              <span className="min-w-0 flex-1 text-xs text-slate-400 dark:text-slate-500">
                Sin presentación
              </span>
            )}
            <Badges
              label={statusBadge.label}
              color="transparent"
              className={`${statusBadge.className} w-fit! shrink-0 whitespace-nowrap`}
            />
          </div>
        </div>
      </button>
      {isOpen && (
        <>
          <i className="absolute inset-x-0 top-full h-[13px] bg-(--tab-bg)" />
          <i
            className={`${curve} right-full bg-[radial-gradient(circle_at_0_0,transparent_11.5px,var(--tab-bg)_12px)] ${
              index % 2 === 0 ? "sm:hidden" : "sm:block"
            } ${index % 3 === 0 ? "lg:hidden" : "lg:block"}`}
          />
          <i
            className={`${curve} left-full bg-[radial-gradient(circle_at_100%_0,transparent_11.5px,var(--tab-bg)_12px)] ${
              index % 2 === 1 ? "sm:hidden" : "sm:block"
            } ${index % 3 === 2 ? "lg:hidden" : "lg:block"}`}
          />
        </>
      )}
    </div>
  );
}

const NEW_MERCHANDISE_ITEM: AssignmentMerchandiseDetailsDto = {
  assignment_merchandise_id: "",
  status: AssignmentOperationalStatus.Pending,
  merchandise_id: null,
  merchandise_name: "Nueva mercadería",
  merchandise_presentation_id: null,
  merchandise_description: null,
  quantity: null,
  weight: null,
  package_count: null,
  merchandise_type: null,
  observations: null,
  has_outsourced_crew: false,
  has_outsourced_machinery: false,
  warehouse: null,
  equipment: null,
  collaborators: [],
  stock_placements: [],
  codes: [],
};

function panelClass(index: number) {
  return `col-span-full rounded-xl rounded-t-none bg-(--tab-bg) p-3 shadow-sm ${
    index % 2 === 0 ? "sm:rounded-tl-none" : "sm:rounded-tl-xl"
  } ${index % 2 === 1 ? "sm:rounded-tr-none" : "sm:rounded-tr-xl"} ${
    index % 3 === 0 ? "lg:rounded-tl-none" : "lg:rounded-tl-xl"
  } ${index % 3 === 2 ? "lg:rounded-tr-none" : "lg:rounded-tr-xl"}`;
}

function MerchandiseDetailPanel({
  item,
  index,
  onEdit,
}: {
  item: AssignmentMerchandiseDetailsDto;
  index: number;
  onEdit: () => void;
}) {
  const val = (v: unknown) => (v == null || v === "" ? "—" : String(v));
  const WAREHOUSE_TYPE_LABELS: Record<string, string> = {
    Fiscal: "Fiscal",
    General: "General",
    Internal: "Interna",
  };

  const parsedOutsourced = parseOutsourcedResources(
    item.additional_data_assignment_merchandise,
  );
  const outsourced = {
    crews: parsedOutsourced.crews
      .map((c) => ({
        name: String(c?.name ?? "").trim(),
        id: String(c?.identification_number ?? "").trim(),
      }))
      .filter((c) => c.name || c.id),
    machines: parsedOutsourced.machines
      .map((m) => ({
        type: m?.type != null ? String(m.type) : "",
        supplier: String(m?.supplier ?? "").trim(),
        chasis: String(m?.chasis ?? "").trim(),
      }))
      .filter((m) => m.type || m.supplier || m.chasis),
  };

  const ownCollaborators = (item.collaborators ?? []).map((c) => ({
    name: c.full_name || c.collaborator_code || "—",
    detail: [c.collaborator_code, c.role != null ? getCollaboratorRoleLabel(c.role) : ""].filter(Boolean).join(" · "),
  }));
  const outsourcedCrewRows = outsourced.crews.map((c) => ({
    name: c.name || "—",
    detail: c.id,
  }));

  const ownEquipment = item.equipment
    ? [{
        name: [item.equipment.brand, item.equipment.model].filter(Boolean).join(" ") || item.equipment.code || item.equipment.license_plate || "—",
        detail: [item.equipment.code || item.equipment.license_plate, item.equipment.equipment_type_name].filter(Boolean).join(" · "),
      }]
    : [];
  const outsourcedMachines = outsourced.machines.map((m) => ({
    name: getMachineryTypeLabel(m.type),
    detail: [m.supplier, m.chasis].filter(Boolean).join(" · "),
  }));

  const resourceCard = (
    title: string,
    badge: string | null,
    rows: { name: string; detail: string }[],
    emptyText = "Sin Datos",
  ) => (
    <div className="rounded-lg bg-slate-500/5 px-3 py-2 dark:bg-slate-700/25">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">{title}</span>
        {badge && (
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
              badge === "Propio"
                ? "bg-blue-500/10 text-blue-600 dark:text-blue-300"
                : "bg-orange-500/10 text-orange-600 dark:text-orange-300"
            }`}
          >
            {badge}
          </span>
        )}
      </div>
      <div className="mt-1.5 flex flex-col gap-1.5">
        {rows.length > 0 ? rows.map((r, i) => (
          <div key={`${r.name}-${i}`} className="min-w-0">
            <p className="truncate text-xs font-medium text-slate-700 dark:text-slate-100">{r.name}</p>
            {r.detail && <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">{r.detail}</p>}
          </div>
        )) : (
          <p className="text-xs text-slate-500 dark:text-slate-400">{emptyText}</p>
        )}
      </div>
    </div>
  );

  const warehouseLabel = item.warehouse
    ? [item.warehouse.code || "—", item.warehouse.warehouse_type != null ? labelOf(WAREHOUSE_TYPE_LABELS, item.warehouse.warehouse_type) : ""]
        .filter(Boolean)
        .join(" · ")
    : "—";

  const positionsLabel = item.stock_placements.length > 0
    ? `${item.stock_placements.length}${
        item.stock_placements.map((sp) => sp.section_information?.code).filter(Boolean).length > 0
          ? ` (${item.stock_placements.map((sp) => sp.section_information?.code).filter(Boolean).join(", ")})`
          : ""
      }`
    : "";

  const codesLabel = item.codes && item.codes.length > 0
    ? item.codes.map((c) => c.code_generated || c.code_id).join(", ")
    : "";

  return (
    <div className={panelClass(index)}>
      <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-[17px] text-slate-600 dark:text-slate-300 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.8fr)_minmax(0,0.8fr)_minmax(0,0.8fr)_minmax(0,1.5fr)]">
        <div className="flex flex-col">
          <span className="text-[12px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Tipo de Descarga</span>
          <span>{getMerchandiseTypeLabel(item.merchandise_type)}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-[12px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Categoría</span>
          <span>{getMerchandiseCategoryLabel(item.category)}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-[12px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Cantidad</span>
          <span>{val(item.quantity)}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-[12px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Peso</span>
          <span>{item.weight != null ? `${item.weight} kg` : "—"}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-[12px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Bultos</span>
          <span>{val(item.package_count)}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-[12px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Bodega</span>
          <span>{warehouseLabel}</span>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {ownCollaborators.length > 0
          ? resourceCard("Personal", "Propio", ownCollaborators)
          : outsourcedCrewRows.length > 0
            ? resourceCard("Personal", "Tercerizado", outsourcedCrewRows)
            : resourceCard("Personal", null, [])}

        {ownEquipment.length > 0
          ? resourceCard("Equipo y maquinaria", "Propio", ownEquipment)
          : outsourcedMachines.length > 0
            ? resourceCard("Equipo y maquinaria", "Tercerizado", outsourcedMachines)
            : resourceCard("Equipo y maquinaria", null, [])}
      </div>

      {(positionsLabel || codesLabel) && (
        <div className="mt-3 grid grid-cols-1 gap-x-4 gap-y-2 text-xs text-slate-600 dark:text-slate-300 sm:grid-cols-2">
          {positionsLabel && (
            <div className="flex flex-col">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Posiciones</span>
              <span>{positionsLabel}</span>
            </div>
          )}
          {codesLabel && (
            <div className="flex flex-col">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Códigos</span>
              <span>{codesLabel}</span>
            </div>
          )}
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-end justify-between gap-2">
        <div className="min-w-0 flex-1">
          {item.merchandise_description && (
            <p className="text-xs text-slate-600 dark:text-slate-300">
              <span className="font-semibold text-slate-500 dark:text-slate-400">Descripción: </span>
              {item.merchandise_description}
            </p>
          )}
        </div>
        <Button
          type="button"
          size="small"
          label="Editar"
          icon={<Pencil size={14} />}
          onClick={onEdit}
          className="text-[12px]! rounded-md! bg-alpac-primary-500 text-white!"
        />
      </div>

      {item.observations && (
        <p className="mt-2 text-xs italic text-slate-500 dark:text-slate-400">
          {item.observations}
        </p>
      )}
    </div>
  );
}

export function AssignmentDetailModal({
  isOpen,
  onClose,
  operationalOrderId,
  assignmentId,
  onSendToUnloading,
  isSendingToUnloading,
  onNavigateToAssignment,
  primaryActionLabel,
  onPrimaryAction,
  isPrimaryActionLoading = false,
}: AssignmentDetailModalProps) {
  const { companyId, moduleCode } = useUserStore();

  const [localSelection, setLocalSelection] = useState<{
    operationalOrderId: string;
    assignmentId: string;
  } | null>(null);

  const activeOperationalOrderId =
    localSelection?.operationalOrderId ?? operationalOrderId;
  const activeAssignmentId = localSelection?.assignmentId ?? assignmentId;

  useEffect(() => {
    setLocalSelection(null);
  }, [operationalOrderId, assignmentId, isOpen]);

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const payloadAssignmentDetails = useMemo(() => {
    if (!isOpen || !activeOperationalOrderId || !activeAssignmentId) return null;
    return {
      company_id: companyId,
      module_code: moduleCode,
      operational_order_id: activeOperationalOrderId,
      assignment_id: activeAssignmentId,
    };
  }, [
    isOpen,
    activeOperationalOrderId,
    activeAssignmentId,
    companyId,
    moduleCode,
  ]);

  const { GetAssignmentDetails } = useWarehouseAssignment({
    payloadAssignmentDetails,
  });
  const { GetOperationalOrderDetail } = useOperationalOrders({
    detailPayload:
      isOpen && activeOperationalOrderId && companyId && moduleCode
        ? {
            company_id: companyId,
            module_code: moduleCode,
            operational_order_id: activeOperationalOrderId,
          }
        : null,
  });

  const { data: detail, isLoading } = GetAssignmentDetails;
  const { data: orderDetail, isLoading: isOrderLoading } =
    GetOperationalOrderDetail;

  const [isDocumentNumberVisible, setIsDocumentNumberVisible] = useState(true);
  const [openMerchandiseId, setOpenMerchandiseId] = useState<string | null>(null);
  const [editingMerchandiseId, setEditingMerchandiseId] = useState<string | null>(
    null,
  );
  const [isAddingMerchandise, setIsAddingMerchandise] = useState(false);

  useEffect(() => {
    setOpenMerchandiseId(null);
    setEditingMerchandiseId(null);
    setIsAddingMerchandise(false);
  }, [activeAssignmentId]);

  const handleSelectReceptionAssignment = useCallback(
    (item: ReceptionAssignmentShortcutDto) => {
      if (!item.assignment_id || !item.operational_order_id) return;
      if (
        item.assignment_id === activeAssignmentId &&
        item.operational_order_id === activeOperationalOrderId
      ) {
        return;
      }
      setOpenMerchandiseId(null);
      setEditingMerchandiseId(null);
      setIsAddingMerchandise(false);
      scrollContainerRef.current?.scrollTo({ top: 0 });
      if (onNavigateToAssignment) {
        onNavigateToAssignment(item.operational_order_id, item.assignment_id);
      } else {
        setLocalSelection({
          operationalOrderId: item.operational_order_id,
          assignmentId: item.assignment_id,
        });
      }
    },
    [
      activeAssignmentId,
      activeOperationalOrderId,
      onNavigateToAssignment,
    ],
  );

  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const { UpdateAssignment } = useWarehouseAssignment();

  const handleApplyConfig = useCallback(
    async (request: ApplyConfigRequest) => {
      if (!activeOperationalOrderId || !activeAssignmentId) return;
      const source = request.source;
      const targets = (detail?.merchandises ?? []).filter((m) =>
        request.targetIds.includes(m.assignment_merchandise_id),
      );
      if (targets.length === 0) return;

      const patches = targets.map((target) => {
        const patch: Record<string, unknown> = {
          assignment_merchandise_id: target.assignment_merchandise_id,
          merchandise_id: target.merchandise_id,
        };
        if (request.categories.warehouse) {
          patch.warehouse_id = source.warehouseId || null;
        }
        if (request.categories.equipment) {
          patch.equipment_id = source.equipmentId || null;
          patch.has_outsourced_machinery = source.hasMachine;
          patch.outsourced_machineries = source.hasMachine
            ? source.machines.map((m) => ({ ...m, type: Number(m.type) }))
            : [];
        }
        if (request.categories.collaborators) {
          patch.has_outsourced_crew = source.hasCrew;
          patch.outsourced_crews = source.hasCrew ? source.crews : [];
          const existingCollabs = (target.collaborators ?? []).map((c) => ({
            assignment_collaborator_id: c.assignment_collaborator_id,
            collaborator_id: c.collaborator_id,
            role: 1,
            is_deleted: true,
          }));
          const newCollabs = source.collaborators.map((c) => ({
            collaborator_id: c.collaborator_id,
            role: Number(c.role) || 1,
            is_deleted: false,
          }));
          patch.collaborators = [...existingCollabs, ...newCollabs];
        }
        return patch;
      });

      setIsSavingEdit(true);
      try {
        await UpdateAssignment.mutateAsync({
          company_id: companyId ?? "",
          module_code: moduleCode ?? "",
          operational_order_id: activeOperationalOrderId,
          assignment_id: activeAssignmentId,
          merchandises: patches as any,
        });
      } finally {
        setIsSavingEdit(false);
      }
    },
    [
      activeOperationalOrderId,
      activeAssignmentId,
      detail,
      companyId,
      moduleCode,
      UpdateAssignment,
    ],
  );

  const handleSaveNewMerchandise = async (changes: MerchandiseChanges) => {
    if (changes.is_deleted) {
      setIsAddingMerchandise(false);
      return;
    }
    if (!activeOperationalOrderId || !activeAssignmentId) return;

    const newMerchandise = mapChangesToNewAssignmentMerchandiseBody(changes);

    setIsSavingEdit(true);
    try {
      await UpdateAssignment.mutateAsync({
        company_id: companyId ?? "",
        module_code: moduleCode ?? "",
        operational_order_id: activeOperationalOrderId,
        assignment_id: activeAssignmentId,
        merchandises: [newMerchandise],
      });
      setIsAddingMerchandise(false);
    } finally {
      setIsSavingEdit(false);
    }
  };

  const { GetWarehouses } = useWarehouse({
    getWarehousesPayload:
      companyId && moduleCode
        ? { company_id: companyId, module_code: moduleCode }
        : undefined,
  });
  const warehouses = GetWarehouses.data?.data ?? [];

  const { GetEquipments } = useEquipment(
    companyId && moduleCode
      ? { company_id: companyId, module_code: moduleCode, page_number: 1, page_size: 100 }
      : null,
  );
  const equipments = GetEquipments.data?.data ?? [];

  const statusBadge = detail
    ? getAssignmentStatusBadgeProps(detail.status)
    : null;

  const parsedAdditionalData = useMemo(
    () =>
      parseOperationalOrderAdditionalData(
        orderDetail?.reception_entrance_information?.additional_data,
      ),
    [orderDetail?.reception_entrance_information?.additional_data],
  );
  const evidenceImages = useMemo(
    () => mapEvidenceImages(parsedAdditionalData),
    [parsedAdditionalData],
  );

  const createdAt = detail?.created_at;
  const customerName =
    detail?.consignee?.customer_trade_name ||
    detail?.consignee?.customer_legal_name ||
    detail?.customer_name ||
    "—";

  return (
    <Modal
      isOpen={isOpen && Boolean(activeAssignmentId)}
      onClose={onClose}
      variant="default"
      size="5xl"      // dejalo asi, no lo cambies
      title={
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-wrap sm:flex-nowrap">
          <span className="truncate min-w-0">Detalle de Asignación y Orden Operativa</span>
          {statusBadge && (
            <Badges
              label={statusBadge.label}
              color="transparent"
              className={`${statusBadge.className} w-fit! shrink-0 px-2.5! py-0.5! text-xs font-semibold`}
            />
          )}
          {detail?.is_alerted && (
            <>
              <span className="sm:hidden inline-flex shrink-0" title="Mercadería alertada">
                <AlertTriangle size={16} className="text-red-600 dark:text-red-400 shrink-0" />
              </span>
              <span className="hidden sm:inline-flex">
                <Badges
                  label="Mercadería alertada"
                  color="danger"
                  className="bg-red-100 text-red-800 border border-red-200 dark:bg-red-900/40 dark:text-red-200 dark:border-red-800 w-fit! shrink-0 px-2.5! py-0.5! text-xs font-semibold"
                />
              </span>
            </>
          )}
          {!isDocumentNumberVisible && detail?.document_number ? (
            <span className="inline-flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-300 min-w-0 shrink">
              <FileText size={14} className="shrink-0" />
              <span className="max-w-full break-all sm:truncate sm:max-w-[12rem] md:max-w-[16rem] sm:break-normal">
                {detail.document_number}
              </span>
            </span>
          ) : null}
        </div>
      }
      description="Consulta la información completa de la asignación, la mercancía y la orden de compra asociada."
      panelClassName={[
        "flex max-h-[min(94dvh,50rem)] flex-col overflow-hidden",
        "!mx-2 !my-2 sm:!mx-4 sm:!my-6",
        "rounded-xl sm:!rounded-2xl !p-4 sm:!p-6",
      ].join(" ")}
      contentClassName="flex min-h-0 flex-1 flex-col"
    >
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        {isLoading || isOrderLoading ? (
          <div className="px-3 py-16 text-center">
            <Loader title="Cargando detalle de la asignación..." />
          </div>
        ) : !detail ? (
          <div className="px-3 py-16 text-center text-sm text-slate-500 dark:text-slate-400">
            No se encontró la información de la asignación seleccionada.
          </div>
        ) : (
          <>
            <div
              ref={scrollContainerRef}
              className="scrollbar-dashboard min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain pr-1"
            >
              <div className="flex flex-col gap-5 pb-2">
                <section className="flex flex-col gap-3">
                  <h4 className={sectionTitleClassName}>Información general</h4>
                  <div className="grid grid-cols-1 p-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <DetailField
                      label="Fecha de Creación"
                      value={
                        createdAt
                          ? dayjs(createdAt).format("DD/MM/YYYY HH:mm")
                          : "—"
                      }
                      icon={<Calendar size={18} />}
                    />

                    <DetailField
                      label="Recepción / PO"
                      value={
                        <span>
                          {detail.reception_code || "—"}
                          {detail.po_code ? ` / PO: ${detail.po_code}` : ""}
                        </span>
                      }
                      icon={<Package size={18} />}
                    />

                    <DetailField
                      label="Cliente"
                      value={customerName}
                      icon={<UserRound size={18} />}
                    />
                  </div>
                </section>

                {detail && (
                  <section className="flex flex-col gap-3">
                    <h4
                      className={`${sectionTitleClassName} flex items-center justify-between gap-2`}
                    >
                      <span>Mercaderías asignadas</span>
                      <Button
                        type="button"
                        size="small"
                        label="Crear mercadería"
                        icon={<Plus className="h-3.5 w-3.5" />}
                        disabled={isAddingMerchandise}
                        onClick={() => {
                          setOpenMerchandiseId(null);
                          setEditingMerchandiseId(null);
                          setIsAddingMerchandise(true);
                        }}
                        className="shrink-0 rounded-md! bg-alpac-primary-500 tracking-normal! text-white!"
                      />
                    </h4>
                    {detail.merchandises.length === 0 && !isAddingMerchandise && (
                      <p className="m-0 text-xs text-slate-500 dark:text-slate-400">
                        No hay mercaderías asignadas.
                      </p>
                    )}
                    <div
                      className={
                        openMerchandiseId === null && !isAddingMerchandise
                          ? "max-h-[10.5rem] overflow-y-auto pr-1"
                          : "pr-1"
                      }
                    >
                      <div className="grid grid-flow-row-dense grid-cols-1 gap-3 [--tab-bg:#f1f5f9] sm:grid-cols-2 lg:grid-cols-3 dark:[--tab-bg:#2a364b]">
                        {detail.merchandises.map((item, index) => {
                          const id = item.assignment_merchandise_id;
                          const isOpen = openMerchandiseId === id;
                          return (
                            <Fragment key={id}>
                              <MerchandiseCard
                                item={item}
                                index={index}
                                isOpen={isOpen}
                                onToggle={() => {
                                  setIsAddingMerchandise(false);
                                  setOpenMerchandiseId(isOpen ? null : id);
                                }}
                              />
                              {isOpen && (
                                editingMerchandiseId ===
                                item.assignment_merchandise_id ? (
                                  <div
                                    className={panelClass(index)}
                                  >
                                    <MerchandiseEditForm
                                      item={item}
                                      warehouses={warehouses}
                                      equipments={equipments}
                                      otherMerchandises={detail.merchandises.filter(
                                        (m) => m.assignment_merchandise_id !== item.assignment_merchandise_id,
                                      )}
                                      isSaving={isSavingEdit}
                                      onCancel={() => setEditingMerchandiseId(null)}
                                      onApplyConfig={handleApplyConfig}
                                      onSave={async (changes: MerchandiseChanges) => {
                                        if (!activeOperationalOrderId || !activeAssignmentId) return;
                                        setIsSavingEdit(true);
                                        try {
                                          await UpdateAssignment.mutateAsync({
                                            company_id: companyId ?? "",
                                            module_code: moduleCode ?? "",
                                            operational_order_id: activeOperationalOrderId,
                                            assignment_id: activeAssignmentId,
                                            merchandises: [
                                              mapChangesToUpdateMerchandiseBody(item, changes),
                                            ],
                                          });
                                          setEditingMerchandiseId(null);
                                        } finally {
                                          setIsSavingEdit(false);
                                        }
                                      }}
                                    />
                                  </div>
                                ) : (
                                  <MerchandiseDetailPanel
                                    item={item}
                                    index={index}
                                    onEdit={() =>
                                      setEditingMerchandiseId(
                                        item.assignment_merchandise_id,
                                      )
                                    }
                                  />
                                )
                              )}
                            </Fragment>
                          );
                        })}
                        {isAddingMerchandise && (
                          <Fragment key="__new_merchandise__">
                            <MerchandiseCard
                              item={NEW_MERCHANDISE_ITEM}
                              index={detail.merchandises.length}
                              isOpen={true}
                              onToggle={() => setIsAddingMerchandise(false)}
                            />
                            <div className={panelClass(detail.merchandises.length)}>
                              <MerchandiseEditForm
                                item={NEW_MERCHANDISE_ITEM}
                                warehouses={warehouses}
                                equipments={equipments}
                                otherMerchandises={detail.merchandises}
                                isSaving={isSavingEdit}
                                onCancel={() => setIsAddingMerchandise(false)}
                                onSave={handleSaveNewMerchandise}
                                canCreateCatalogItems
                              />
                            </div>
                          </Fragment>
                        )}
                      </div>
                    </div>
                  </section>
                )}

                {detail.observations && (
                  <section className="flex flex-col gap-3">
                    <h4 className={sectionTitleClassName}>Observaciones</h4>
                    <div className="grid grid-cols-1 p-1 gap-4">
                      <DetailField
                        label="Observaciones"
                        value={detail.observations}
                        icon={<FileText size={18} />}
                      />
                    </div>
                  </section>
                )}

                {orderDetail ? (
                  <>
                    <GeneralInformationSection
                      detail={orderDetail}
                      onDocumentNumberVisibilityChange={setIsDocumentNumberVisible}
                      hidePoCode
                      hideDescription
                      hideAlertedBadge
                      hideConsigneesSection
                    />
                    <ReceptionAssignmentsSection
                      assignments={detail.other_reception_assignments}
                      onSelectAssignment={handleSelectReceptionAssignment}
                    />
                    {orderDetail.reception_entrance_information ? (
                      <ReceptionInformationSection
                        receptionInfo={orderDetail.reception_entrance_information}
                        hideReceptionCode
                      />
                    ) : null}
                    {orderDetail.reception_entrance_information
                      ?.reception_transport_entrance_information ? (
                      <TransportInformationSection
                        transportInfo={
                          orderDetail.reception_entrance_information
                            .reception_transport_entrance_information
                        }
                      />
                    ) : null}
                    <EvidenceInformationSection images={evidenceImages} />
                  </>
                ) : null}
              </div>
            </div>

            <div className="-mx-4 -mb-4 mt-0 shrink-0 border-t border-t-slate-300 bg-white px-4 py-4 dark:border-t-neutral-600 dark:bg-[#272b34] sm:-mx-6 sm:-mb-6 sm:px-6 rounded-b-xl">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
                <Button
                  type="button"
                  label="Cerrar"
                  size="giant"
                  isHiddenLabelOnMobile
                  icon={<XIcon size={18} />}
                  onClick={onClose}
                  className="w-full sm:w-auto text-[14px]! rounded-md! text-white! bg-slate-500! dark:bg-slate-700! hover:bg-slate-600! dark:hover:bg-slate-600!"
                />
                {onPrimaryAction ? (
                  <Button
                    type="button"
                    label={
                      isPrimaryActionLoading
                        ? "Iniciando..."
                        : primaryActionLabel || "Continuar"
                    }
                    size="giant"
                    icon={<Send size={18} />}
                    onClick={() => onPrimaryAction(detail)}
                    disabled={isPrimaryActionLoading}
                    className="w-full sm:w-auto text-[14px]! rounded-md! text-white! bg-alpac-primary-500! hover:bg-alpac-primary-600 dark:bg-alpac-primary-700! justify-center!"
                  />
                ) : canSendDetailToUnloading(detail) && onSendToUnloading && (
                  <Button
                    type="button"
                    label={
                      isSendingToUnloading ? "Enviando..." : "Enviar a descarga"
                    }
                    size="giant"
                    icon={<Send size={18} />}
                    onClick={() => onSendToUnloading(detail)}
                    disabled={isSendingToUnloading}
                    className="w-full sm:w-auto text-[14px]! rounded-md! text-white! bg-alpac-primary-500! hover:bg-alpac-primary-600 dark:bg-alpac-primary-700! justify-center!"
                  />
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
