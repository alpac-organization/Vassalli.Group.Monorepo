import { useMemo } from "react";
import { Badges, Button, Modal } from "@alpac/design-system";
import dayjs from "dayjs";
import {
  Building2,
  Calendar,
  CheckCircle2,
  FileText,
  Package,
  Send,
  ShieldAlert,
  UserRound,
  Warehouse,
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
import { CustomerInformationSection } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/ongoing-operations/components/operational-order-detail-modal/components/customer-information-section";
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

function MerchandiseCard({ item }: { item: AssignmentMerchandiseDetailsDto }) {
  const statusBadge = getAssignmentStatusBadgeProps(item.status);
  const metrics = [
    item.quantity != null ? `Cantidad: ${item.quantity}` : null,
    item.weight != null ? `Peso: ${item.weight}` : null,
    item.package_count != null ? `Bultos: ${item.package_count}` : null,
  ].filter(Boolean);

  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-700 dark:bg-slate-800/50">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-col min-w-0">
          <span className="font-semibold text-slate-800 dark:text-slate-100">
            {item.merchandise_name || "Mercadería sin especificar"}
          </span>
          {item.merchandise_presentation_name && (
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {item.merchandise_presentation_name}
            </span>
          )}
        </div>
        <Badges
          label={statusBadge.label}
          color="transparent"
          className={`${statusBadge.className} w-fit!`}
        />
      </div>

      {item.merchandise_description && (
        <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
          {item.merchandise_description}
        </p>
      )}

      {metrics.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-600 dark:text-slate-300">
          {metrics.map((metric) => (
            <span
              key={metric}
              className="rounded-md border border-slate-200 bg-white px-2 py-0.5 dark:border-slate-700 dark:bg-slate-900/40"
            >
              {metric}
            </span>
          ))}
        </div>
      )}

      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
        {item.warehouse && (
          <span className="inline-flex items-center gap-1">
            <Warehouse size={14} /> Bodega: {item.warehouse.code || "—"}
          </span>
        )}
        {item.equipment && (
          <span className="inline-flex items-center gap-1">
            <Wrench size={14} /> Equipo:{" "}
            {item.equipment.code || item.equipment.license_plate || "—"}
          </span>
        )}
        {item.collaborators.length > 0 && (
          <span className="inline-flex items-center gap-1">
            <UserRound size={14} /> Colaboradores:{" "}
            {item.collaborators
              .map((c) => c.full_name || c.collaborator_code || "—")
              .join(", ")}
          </span>
        )}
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
        {item.stock_placements.length > 0 && (
          <span className="inline-flex items-center gap-1">
            <Building2 size={14} /> Posiciones: {item.stock_placements.length}
          </span>
        )}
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

  const statusBadge = getAssignmentStatusBadgeProps(detail?.status);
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
      title="Detalle de Asignación y Orden Operativa"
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
                {/* Información General (Estado, Alerta, Fecha) */}
                <section className="flex flex-col gap-3">
                  <h4 className={sectionTitleClassName}>Información general</h4>
                  <div className="grid grid-cols-1 p-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <DetailField
                      label="Estado"
                      value={
                        <Badges
                          label={statusBadge.label}
                          color="transparent"
                          className={`${statusBadge.className} w-fit!`}
                        />
                      }
                      icon={<CheckCircle2 size={18} />}
                    />

                    {detail.is_alerted && (
                      <DetailField
                        label="Alerta"
                        value={
                          <Badges
                            label="Mercadería alertada"
                            color="danger"
                            className="bg-red-100 text-red-800 border-red-200 dark:bg-red-900/40 dark:text-red-200 dark:border-red-800 w-fit! px-2.5! py-0.5! text-xs font-bold"
                          />
                        }
                        icon={<ShieldAlert size={18} className="text-red-500" />}
                      />
                    )}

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
                      label="No. Documento"
                      value={detail.document_number || "—"}
                      icon={<FileText size={18} />}
                    />

                    <DetailField
                      label="Cliente"
                      value={customerName}
                      icon={<UserRound size={18} />}
                    />
                  </div>
                </section>

                {/* Resumen de mercaderías */}
                <section className="flex flex-col gap-3">
                  <h4 className={sectionTitleClassName}>
                    Resumen de mercaderías
                  </h4>
                  <div className="grid grid-cols-1 p-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <DetailField
                      label="Mercaderías"
                      value={detail.total_merchandise_count}
                      icon={<Package size={18} />}
                    />
                    <DetailField
                      label="Con bodega"
                      value={detail.merchandise_with_warehouse_count}
                      icon={<Building2 size={18} />}
                    />
                    <DetailField
                      label="Con colaboradores"
                      value={detail.merchandise_with_collaborators_count}
                      icon={<CheckCircle2 size={18} />}
                    />
                    <DetailField
                      label="Con equipo"
                      value={detail.merchandise_with_equipment_count}
                      icon={<FileText size={18} />}
                    />
                  </div>
                </section>

                {/* Mercaderías de la asignación */}
                {detail.merchandises.length > 0 && (
                  <section className="flex flex-col gap-3">
                    <h4 className={sectionTitleClassName}>
                      Mercaderías asignadas
                    </h4>
                    <div className="flex flex-col gap-2">
                      {detail.merchandises.map((item) => (
                        <MerchandiseCard
                          key={item.assignment_merchandise_id}
                          item={item}
                        />
                      ))}
                    </div>
                  </section>
                )}

                {/* Observaciones */}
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
                    <GeneralInformationSection detail={orderDetail} />
                    <CustomerInformationSection
                      customer={orderDetail.customer_information}
                    />
                    {orderDetail.reception_entrance_information ? (
                      <ReceptionInformationSection
                        receptionInfo={orderDetail.reception_entrance_information}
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

            {/* Footer estándar de modal de detalle */}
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
                ) : canSendAssignmentToUnloading(detail.status) &&
                  onSendToUnloading && (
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
