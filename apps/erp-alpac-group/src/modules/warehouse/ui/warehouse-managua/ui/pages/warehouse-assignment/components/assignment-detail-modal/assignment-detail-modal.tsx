import { Fragment, useMemo, useState } from "react";
import { Badges, Button, Modal } from "@alpac/design-system";
import dayjs from "dayjs";
import {
  Calendar,
  ChevronDown,
  FileText,
  Package,
  Send,
  UserRound,
  Wrench,
  XIcon,
} from "lucide-react";
import { DetailField } from "@app/shared/components/detail-field/detail-field";
import { Loader } from "@app/shared/components/loaders/loader";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useWarehouseAssignment } from "@app/modules/warehouse/ui/hooks/warehouse-managua/useAssignment";
import { useOperationalOrders } from "@app/modules/warehouse/ui/hooks/warehouse-managua/useOperationalOrders";
import type {
  AssignmentMerchandiseDetailsDto,
  AssignmentOperationalDetailsDto,
} from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/warehouse-assignment/get-assignment-details";
import { parseOperationalOrderAdditionalData } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/operational-orders/get-operational-order-detail-response";
import { GeneralInformationSection } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/ongoing-operations/components/operational-order-detail-modal/components/general-information-section";
import { ReceptionInformationSection } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/ongoing-operations/components/operational-order-detail-modal/components/reception-information-section";
import { TransportInformationSection } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/ongoing-operations/components/operational-order-detail-modal/components/transport-information-section";
import { EvidenceInformationSection } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/ongoing-operations/components/operational-order-detail-modal/components/evidence-information-section";
import { mapEvidenceImages } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/ongoing-operations/components/operational-order-detail-modal/utils/operational-order-detail.utils";
import {
  canSendAssignmentToUnloading,
  getAssignmentStatusBadgeProps,
} from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/warehouse-assignment/utils/assignment-page.utils";
import { sectionTitleClassName } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/warehouse-assignment/utils/styles";

interface AssignmentDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  operationalOrderId: string | null;
  assignmentId: string | null;
  onSendToUnloading?: (assignment: AssignmentOperationalDetailsDto) => void;
  isSendingToUnloading?: boolean;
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
  const curve = "absolute top-[calc(100%+1px)] hidden size-3";

  return (
    <div className={`relative flex h-full ${isOpen ? "z-10" : ""}`}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className={`flex min-h-[4.5rem] h-full w-full items-center justify-between gap-2 border p-3 text-left transition-colors ${
          isOpen
            ? "rounded-t-xl border-(--tab-border) border-b-transparent bg-(--tab-bg)"
            : "rounded-xl border-slate-200 bg-slate-50/70 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/50 dark:hover:bg-slate-800"
        }`}
      >
        <div className="flex min-w-0 flex-col">
          <span className="font-semibold text-slate-800 dark:text-slate-100">
            {item.merchandise_name || "Mercadería sin especificar"}
          </span>
          {item.merchandise_presentation_name && (
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {item.merchandise_presentation_name}
            </span>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Badges
            label={statusBadge.label}
            color="transparent"
            className={`${statusBadge.className} w-fit!`}
          />
          <ChevronDown
            className={`h-4 w-4 text-slate-500 transition-transform duration-300 ${
              isOpen ? "rotate-180" : "rotate-0"
            }`}
          />
        </div>
      </button>
      {isOpen && (
        <>
          <i className="absolute inset-x-0 top-full h-[13px] border-x border-(--tab-border) bg-(--tab-bg)" />
          <i
            className={`${curve} -left-[11px] bg-[radial-gradient(circle_at_0_0,transparent_10.5px,var(--tab-border)_11px_12px,var(--tab-bg)_12px)] ${
              index % 2 === 0 ? "sm:hidden" : "sm:block"
            } ${index % 3 === 0 ? "lg:hidden" : "lg:block"}`}
          />
          <i
            className={`${curve} -right-[11px] bg-[radial-gradient(circle_at_100%_0,transparent_10.5px,var(--tab-border)_11px_12px,var(--tab-bg)_12px)] ${
              index % 2 === 1 ? "sm:hidden" : "sm:block"
            } ${index % 3 === 2 ? "lg:hidden" : "lg:block"}`}
          />
        </>
      )}
    </div>
  );
}

function MerchandiseDetailPanel({
  item,
  index,
}: {
  item: AssignmentMerchandiseDetailsDto;
  index: number;
}) {
  const val = (v: unknown) => (v == null || v === "" ? "—" : String(v));

  return (
    <div
      className={`col-span-full rounded-xl rounded-t-none border border-(--tab-border) bg-(--tab-bg) p-3 ${
        index % 2 === 0 ? "sm:rounded-tl-none" : "sm:rounded-tl-xl"
      } ${index % 2 === 1 ? "sm:rounded-tr-none" : "sm:rounded-tr-xl"} ${
        index % 3 === 0 ? "lg:rounded-tl-none" : "lg:rounded-tl-xl"
      } ${index % 3 === 2 ? "lg:rounded-tr-none" : "lg:rounded-tr-xl"}`}
    >
      <div className="grid grid-cols-1 gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-300 sm:grid-cols-2">
        <div className="flex flex-col">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Tipo
          </span>
          <span>{val(item.merchandise_type)}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Categoría
          </span>
          <span>{val(item.category)}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Cantidad
          </span>
          <span>{val(item.quantity)}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Peso
          </span>
          <span>{item.weight != null ? `${item.weight} kg` : "—"}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Bultos
          </span>
          <span>{val(item.package_count)}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Bodega
          </span>
          <span>
            {item.warehouse
              ? `${item.warehouse.code || "—"}${
                  item.warehouse.warehouse_type != null
                    ? ` (${item.warehouse.warehouse_type})`
                    : ""
                }`
              : "—"}
          </span>
        </div>
        <div className="flex flex-col">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Equipo
          </span>
          <span>
            {item.equipment
              ? `${item.equipment.code || item.equipment.license_plate || "—"}${
                  item.equipment.brand || item.equipment.model
                    ? ` · ${[item.equipment.brand, item.equipment.model]
                        .filter(Boolean)
                        .join(" ")}`
                    : ""
                }`
              : "—"}
          </span>
        </div>
        <div className="flex flex-col">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Colaboradores
          </span>
          <span>
            {item.collaborators.length > 0
              ? item.collaborators
                  .map((c) => c.full_name || c.collaborator_code || "—")
                  .join(", ")
              : "—"}
          </span>
        </div>
        <div className="flex flex-col">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Posiciones
          </span>
          <span>
            {item.stock_placements.length > 0
              ? `${item.stock_placements.length}${
                  item.stock_placements
                    .map((sp) => sp.section_information?.code)
                    .filter(Boolean).length > 0
                    ? ` (${item.stock_placements
                        .map((sp) => sp.section_information?.code)
                        .filter(Boolean)
                        .join(", ")})`
                    : ""
                }`
              : "—"}
          </span>
        </div>
        <div className="flex flex-col">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Códigos
          </span>
          <span>
            {item.codes && item.codes.length > 0
              ? item.codes
                  .map((c) => c.code_generated || c.code_id)
                  .join(", ")
              : "—"}
          </span>
        </div>
        <div className="flex flex-col">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Datos adicionales
          </span>
          <span>
            {item.additional_data_assignment_merchandise &&
            item.additional_data_assignment_merchandise !== "{}"
              ? item.additional_data_assignment_merchandise
              : "—"}
          </span>
        </div>
      </div>

      {item.merchandise_description && (
        <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
          {item.merchandise_description}
        </p>
      )}

      {(item.has_outsourced_crew || item.has_outsourced_machinery) && (
        <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-600 dark:text-slate-300">
          {item.has_outsourced_crew && (
            <span className="inline-flex items-center gap-1">
              <UserRound size={14} /> Cuadrilla tercerizada
            </span>
          )}
          {item.has_outsourced_machinery && (
            <span className="inline-flex items-center gap-1">
              <Wrench size={14} /> Maquinaria tercerizada
            </span>
          )}
        </div>
      )}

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
  primaryActionLabel,
  onPrimaryAction,
  isPrimaryActionLoading = false,
}: AssignmentDetailModalProps) {
  const { companyId, moduleCode } = useUserStore();

  const payloadAssignmentDetails = useMemo(() => {
    if (!isOpen || !operationalOrderId || !assignmentId) return null;
    return {
      company_id: companyId,
      module_code: moduleCode,
      operational_order_id: operationalOrderId,
      assignment_id: assignmentId,
    };
  }, [isOpen, operationalOrderId, assignmentId, companyId, moduleCode]);

  const { GetAssignmentDetails } = useWarehouseAssignment({
    payloadAssignmentDetails,
  });
  const { GetOperationalOrderDetail } = useOperationalOrders({
    detailPayload:
      isOpen && operationalOrderId && companyId && moduleCode
        ? {
            company_id: companyId,
            module_code: moduleCode,
            operational_order_id: operationalOrderId,
          }
        : null,
  });

  const { data: detail, isLoading } = GetAssignmentDetails;
  const { data: orderDetail, isLoading: isOrderLoading } =
    GetOperationalOrderDetail;

  const [isDocumentNumberVisible, setIsDocumentNumberVisible] = useState(true);
  const [openMerchandiseId, setOpenMerchandiseId] = useState<string | null>(null);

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
      isOpen={isOpen && Boolean(assignmentId)}
      onClose={onClose}
      variant="default"
      size="7xl"
      title={
        <div className="flex items-center gap-3 min-w-0">
          <span className="truncate">Detalle de Asignación y Orden Operativa</span>
          {statusBadge && (
            <Badges
              label={statusBadge.label}
              color="transparent"
              className={`${statusBadge.className} w-fit! px-2.5! py-0.5! text-xs font-semibold`}
            />
          )}
          {detail?.is_alerted && (
            <Badges
              label="Mercadería alertada"
              color="danger"
              className="bg-red-100 text-red-800 border border-red-200 dark:bg-red-900/40 dark:text-red-200 dark:border-red-800 w-fit! px-2.5! py-0.5! text-xs font-semibold"
            />
          )}
          {!isDocumentNumberVisible && detail?.document_number ? (
            <span className="inline-flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-300 whitespace-nowrap">
              <FileText size={14} className="shrink-0" />
              <span className="truncate max-w-[220px]">{detail.document_number}</span>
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
            <div className="scrollbar-dashboard min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain pr-1">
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

                {detail.merchandises.length > 0 && (
                  <section className="flex flex-col gap-3">
                    <h4 className={sectionTitleClassName}>
                      Mercaderías asignadas
                    </h4>
                    <div
                      className={
                        openMerchandiseId === null
                          ? "max-h-[10.5rem] overflow-y-auto pr-1"
                          : "pr-1"
                      }
                    >
                      <div className="grid grid-flow-row-dense grid-cols-1 gap-3 [--tab-bg:#f8fafc] [--tab-border:#cbd5e1] sm:grid-cols-2 lg:grid-cols-3 dark:[--tab-bg:#1e293b] dark:[--tab-border:#475569]">
                        {detail.merchandises.map((item, index) => {
                          const id = item.assignment_merchandise_id;
                          const isOpen = openMerchandiseId === id;
                          return (
                            <Fragment key={id}>
                              <MerchandiseCard
                                item={item}
                                index={index}
                                isOpen={isOpen}
                                onToggle={() =>
                                  setOpenMerchandiseId(isOpen ? null : id)
                                }
                              />
                              {isOpen && (
                                <MerchandiseDetailPanel item={item} index={index} />
                              )}
                            </Fragment>
                          );
                        })}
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
                ) : canSendAssignmentToUnloading(detail.status) && onSendToUnloading && (
                  <Button
                    type="button"
                    label={
                      isSendingToUnloading ? "Enviando..." : "Enviar a Bodega"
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