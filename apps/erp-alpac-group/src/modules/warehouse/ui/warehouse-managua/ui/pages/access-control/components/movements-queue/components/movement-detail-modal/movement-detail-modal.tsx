import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { Badges, Button, Modal, ScrollArea, SectionHeader, type Option } from "@alpac/design-system";
import { Camera, Check, Clock, FileText, Loader2, Pencil, Plus, Truck, Users, X } from "lucide-react";
import { EditableField } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/access-control/components/movements-queue/components/movement-detail-modal/components/editable-field/editable-field";
import {
  MOVEMENT_DETAIL_DEFAULT_VALUES,
  type MovementDetailFormValues,
  type MovementDetailModalProps,
} from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/access-control/components/movements-queue/components/movement-detail-modal/types/movement-detail.types";
import { EvidenceManager } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/access-control/components/movements-queue/components/movement-detail-modal/components/evidence-manager/evidence-manager";
import { Loader } from "@app/shared/components/loaders/loader";
import {
  editableFieldInputClasses,
  detailSectionsGridClasses,
  detailSectionCardClasses,
  compactSectionFieldsClasses,
  wideSectionFieldsClasses,
} from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/access-control/components/movements-queue/components/movement-detail-modal/variants/global-variants";
import {
  isDucaDocumentType,
  mapDetailToFormValues,
  parseAdditionalData,
} from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/access-control/components/movements-queue/components/movement-detail-modal/utils/mapMovementDetail";
import { normalizeTransportUnitValue, TransportUnit } from "@app/modules/warehouse/domain/enums/warehouse-managua/transport-unit";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useWarehouse } from "@app/modules/warehouse/ui/hooks/useWarehouse";
import {
  extractCustomBranches,
  type CustomBranch,
} from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/custom-branches-response";
import { DocumentEnum, TransportDocumentTypeOptions } from "@app/core/enums/document.enum";

const transportUnitOptions = Object.values(TransportUnit).map((unit) => ({
  value: unit.value,
  label: unit.label,
}));

const transportUnitInlineBadgeClasses =
  "h-8! min-h-8! px-2.5! py-1! rounded-full! bg-blue-100! dark:bg-blue-500/20! border-blue-200! dark:border-blue-500/40! text-blue-700! dark:text-blue-300! text-[12px]! flex! items-center! w-fit! max-w-full! whitespace-nowrap! shrink-0!";

const subsectionTitleClasses =
  "m-0! text-[11px]! font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400";

const documentLabelClasses =
  "text-[11px]! font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400";

const ducasScrollClasses =
  "w-full max-w-[190px] max-h-[190px] mt-2 overflow-y-auto rounded-lg border border-slate-200/60 dark:border-neutral-700/60";

const ducasListClasses =
  "m-0 list-none divide-y divide-slate-200/60 p-0 dark:divide-neutral-700/60";

const ducasCellClasses =
  "break-all py-2.5 pr-3 text-[13px] font-mono font-semibold tracking-tight text-slate-800 dark:text-slate-100";

const ducasEmptyCellClasses =
  "py-2.5 pr-3 text-[13px] font-medium tracking-tight text-slate-400 dark:text-slate-500";

const keyValueClasses = "font-mono! text-[15px]! font-semibold! tracking-wide!";

type DetailSection = {
  id: string;
  label: string;
  subtitle: string;
  icon: ReactNode;
  wide?: boolean;
  render: () => ReactNode;
};

export function MovementDetailModal({
  isOpen,
  receptionId,
  detail,
  isLoading = false,
  onClose,
  onFieldUpdate,
  onDucatUpdate,
  onDucatAdd,
  onEvidenceUpdate,
}: MovementDetailModalProps) {
  void receptionId;
  const [, setEditingFields] = useState<Record<string, boolean>>(
    {},
  );
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [isEditingAll, setIsEditingAll] = useState(false);
  const [ducaDrafts, setDucaDrafts] = useState<Record<string, string>>({});
  const [savingDucaId, setSavingDucaId] = useState<string | null>(null);
  const [isAddingDuca, setIsAddingDuca] = useState(false);
  const [newDucaValue, setNewDucaValue] = useState("");
  const [isSavingNewDuca, setIsSavingNewDuca] = useState(false);

  const { companyId, moduleCode } = useUserStore();
  const { GetCustomBranches } = useWarehouse({
    getCustomBranchesPayload: {
      company_id: companyId,
      module_code: moduleCode,
      page_size: 20,
    },
  });

  const customBranchesOptions = useMemo(() => {
    const branches = extractCustomBranches(GetCustomBranches.data);
    return branches.map((branch: CustomBranch) => ({
      value: branch.custom_branch_id || branch.id || "",
      label: branch.customs_branch_name || branch.name || branch.code || "",
    }));
  }, [GetCustomBranches.data]);

  const formValues = useMemo(
    () =>
      detail ? mapDetailToFormValues(detail) : MOVEMENT_DETAIL_DEFAULT_VALUES,
    [detail],
  );

  const formMethods = useForm<MovementDetailFormValues>({
    mode: "onChange",
    defaultValues: MOVEMENT_DETAIL_DEFAULT_VALUES,
    values: formValues,
    resetOptions: { keepDirty: true },
  });

  const ducatOptions = useMemo<Option[]>(() => {
    const parsed = parseAdditionalData(detail?.additional_data);

    const ducaDocs = (parsed?.document_numbers ?? []).filter(
      (d) =>
        Number(d.document_type) === Number(DocumentEnum.DUCA.value) ||
        d.document_type === 1 ||
        String(d.document_type) === "1" ||
        d.document_type === 3 ||
        String(d.document_type) === "3" ||
        String(d.document_type).toUpperCase().includes("DUCA"),
    );

    return ducaDocs.map((d) => ({
      value: d.document_id || d.operational_order_id || d.document_numbers,
      label: d.document_numbers,
    } as Option));
  }, [detail?.additional_data]);

  const currentDocType = formMethods.watch("document_type");

  const showCustomsDeclaration = useMemo(() => {
    if (currentDocType) {
      const lower = String(currentDocType).toLowerCase();
      if (
        lower.includes("aduan") ||
        lower === "customsdeclaration" ||
        lower === "4"
      ) {
        return true;
      }
      if (lower.includes("duca") || lower === "3") {
        return false;
      }
    }
    return detail ? !isDucaDocumentType(detail) : false;
  }, [currentDocType, detail]);

  useEffect(() => {
    if (!isOpen) {
      setEditingFields({});
      setPreviewImage(null);
      setDucaDrafts({});
      setSavingDucaId(null);
      setIsAddingDuca(false);
      setNewDucaValue("");
      setIsSavingNewDuca(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isEditingAll) {
      const drafts: Record<string, string> = {};
      ducatOptions.forEach((option) => {
        drafts[String(option.value)] = option.label;
      });
      setDucaDrafts(drafts);
    } else {
      setDucaDrafts({});
      setIsAddingDuca(false);
      setNewDucaValue("");
    }
  }, [isEditingAll, ducatOptions]);

  const handleEditStart = (name: string) =>
    setEditingFields((prev) => ({ ...prev, [name]: true }));
  const handleEditEnd = (name: string) =>
    setEditingFields((prev) => ({ ...prev, [name]: false }));

  const handleDucaDraftChange = (id: string, value: string) => {
    setDucaDrafts((prev) => ({ ...prev, [id]: value }));
  };

  const handleCancelDucaEdit = (id: string) => {
    const original = ducatOptions.find((o) => String(o.value) === id)?.label ?? "";
    setDucaDrafts((prev) => ({ ...prev, [id]: original }));
  };

  const handleConfirmDucaEdit = async (id: string) => {
    const nextValue = (ducaDrafts[id] ?? "").trim();
    if (!nextValue || savingDucaId) return;
    setSavingDucaId(id);
    try {
      await onDucatUpdate(id, nextValue);
    } finally {
      setSavingDucaId(null);
    }
  };

  const handleConfirmAddDuca = async () => {
    const nextValue = newDucaValue.trim();
    if (!nextValue || !onDucatAdd || isSavingNewDuca) return;
    setIsSavingNewDuca(true);
    try {
      await onDucatAdd([nextValue]);
      setNewDucaValue("");
      setIsAddingDuca(false);
    } finally {
      setIsSavingNewDuca(false);
    }
  };

  const transportUnitValue = normalizeTransportUnitValue(
    detail?.reception_transport_entrance_information?.transport_unit ?? formValues.transport_unit,
  );
  const isContainerApplicable =
    transportUnitValue == null || transportUnitValue === 1 || transportUnitValue === 3;
  const containerMissingMessage = isContainerApplicable ? "No registrado" : "No aplica";

  const hasVehicleExit = Boolean(formValues.vehicle_exit_date_time?.trim());
  const hasContainerExit = Boolean(formValues.container_exit_date_time?.trim());
  const isExitComplete = hasVehicleExit && (!isContainerApplicable || hasContainerExit);
  const isExitPartial = !isExitComplete && (hasVehicleExit || hasContainerExit);
  const statusLabel = isExitComplete
    ? "Salida completada"
    : isExitPartial
      ? "Salida parcial"
      : "En patio";
  const statusBadgeColor = isExitComplete ? "green" : isExitPartial ? "warning" : "info";

  const sections: DetailSection[] = [
    {
      id: "unidad",
      label: "Unidad y contenedor",
      subtitle: "Unidad de transporte, datos del vehículo y del contenedor si aplica.",
      icon: <Truck size={18} />,
      render: () => (
        <div className={compactSectionFieldsClasses}>
          <EditableField
            name="transport_unit"
            label=""
            ariaLabel="Tipo de unidad"
            formMethods={formMethods}
            isEditing={isEditingAll}
            onEditStart={handleEditStart}
            onEditEnd={handleEditEnd}
            onConfirmUpdate={onFieldUpdate}
            allowEdit={false}
            missingMessage="Unidad no registrada"
            className={transportUnitInlineBadgeClasses}
            options={transportUnitOptions}
            placeholder="Tipo de unidad"
            compact
          />

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="min-w-0">
              <h4 className={subsectionTitleClasses}>Vehículo</h4>
              <div className="mt-2 grid grid-cols-1 gap-4">
                <EditableField
                  name="plate_number"
                  label="Placa"
                  formMethods={formMethods}
                  isEditing={isEditingAll}
                  onEditStart={handleEditStart}
                  onEditEnd={handleEditEnd}
                  onConfirmUpdate={onFieldUpdate}
                  allowEdit={false}
                  missingMessage="Placa no registrada"
                  className={editableFieldInputClasses}
                  valueClassName={keyValueClasses}
                />
                <EditableField
                  name="trailer_chassis"
                  label="Chasis"
                  formMethods={formMethods}
                  isEditing={isEditingAll}
                  onEditStart={handleEditStart}
                  onEditEnd={handleEditEnd}
                  onConfirmUpdate={onFieldUpdate}
                  allowEdit={false}
                  missingMessage="Chasis no registrado"
                  className={editableFieldInputClasses}
                />
              </div>
            </div>

            <div className="min-w-0">
              <h4 className={subsectionTitleClasses}>Contenedor</h4>
              <div className="mt-2 grid grid-cols-1 gap-4">
                <EditableField
                  name="container_number"
                  label="Número"
                  formMethods={formMethods}
                  isEditing={isEditingAll}
                  onEditStart={handleEditStart}
                  onEditEnd={handleEditEnd}
                  onConfirmUpdate={onFieldUpdate}
                  allowEdit={false}
                  missingMessage={containerMissingMessage}
                  className={editableFieldInputClasses}
                />
                <EditableField
                  name="container_plate_number"
                  label="Placa"
                  formMethods={formMethods}
                  isEditing={isEditingAll}
                  onEditStart={handleEditStart}
                  onEditEnd={handleEditEnd}
                  onConfirmUpdate={onFieldUpdate}
                  allowEdit={false}
                  missingMessage={containerMissingMessage}
                  className={editableFieldInputClasses}
                />
                <EditableField
                  name="container_chassis_number"
                  label="Chasis"
                  formMethods={formMethods}
                  isEditing={isEditingAll}
                  onEditStart={handleEditStart}
                  onEditEnd={handleEditEnd}
                  onConfirmUpdate={onFieldUpdate}
                  allowEdit={false}
                  missingMessage={containerMissingMessage}
                  className={editableFieldInputClasses}
                />
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "persona",
      label: "Persona y transportista",
      subtitle: "Identificación del conductor y de la empresa transportista.",
      icon: <Users size={18} />,
      render: () => (
        <div className={wideSectionFieldsClasses}>
          <EditableField
            name="driver_name"
            label="Conductor"
            formMethods={formMethods}
            isEditing={isEditingAll}
            onEditStart={handleEditStart}
            onEditEnd={handleEditEnd}
            onConfirmUpdate={onFieldUpdate}
            allowEdit={false}
            missingMessage="Conductor no registrado"
            className={editableFieldInputClasses}
          />
          <EditableField
            name="driver_license"
            label="Licencia"
            formMethods={formMethods}
            isEditing={isEditingAll}
            onEditStart={handleEditStart}
            onEditEnd={handleEditEnd}
            onConfirmUpdate={onFieldUpdate}
            allowEdit={false}
            missingMessage="Licencia no registrada"
            className={editableFieldInputClasses}
          />
          <div className="min-w-0 sm:col-span-2">
            <EditableField
              name="transport_company"
              label="Empresa transportista"
              formMethods={formMethods}
              isEditing={isEditingAll}
              onEditStart={handleEditStart}
              onEditEnd={handleEditEnd}
              onConfirmUpdate={onFieldUpdate}
              allowEdit={false}
              missingMessage="Transportista no registrado"
              className={editableFieldInputClasses}
            />
          </div>
        </div>
      ),
    },
    {
      id: "documentacion",
      label: "Documentación aduanera",
      subtitle: "DUCAs o declaración aduanera, aduana de ingreso y número de marchamo.",
      icon: <FileText size={18} />,
      render: () => (
        <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-start">
          {!showCustomsDeclaration && (
            <div className="w-full min-w-0 sm:w-auto sm:shrink-0">
              <div className="flex items-center justify-between gap-2">
                <span className={documentLabelClasses}>
                  DUCAs del ingreso ({ducatOptions.length})
                </span>
                {isEditingAll && onDucatAdd && !isAddingDuca && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsAddingDuca(true);
                      setNewDucaValue("");
                    }}
                    className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-medium text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 transition-colors"
                    title="Agregar DUCA"
                  >
                    <Plus size={13} />
                    <span>Agregar</span>
                  </button>
                )}
              </div>
              <div className={ducasScrollClasses}>
                {ducatOptions.length > 0 || isAddingDuca ? (
                  <ul className={ducasListClasses}>
                    {ducatOptions.map((option) => {
                      const id = String(option.value);
                      const isSavingDuca = savingDucaId === id;
                      const draftValue = ducaDrafts[id] ?? option.label;
                      return (
                        <li key={id} className="py-2">
                          {isEditingAll ? (
                            <div className="flex items-center gap-1.5">
                              <input
                                value={draftValue}
                                onChange={(e) => handleDucaDraftChange(id, e.target.value)}
                                className="min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-2 py-1.5 text-[12px] font-mono text-slate-800 outline-none focus:border-cyan-500 dark:border-slate-600 dark:bg-[#1e2229] dark:text-slate-100"
                                disabled={isSavingDuca}
                                aria-label="Número de DUCA"
                              />
                              <button
                                type="button"
                                onClick={() => handleCancelDucaEdit(id)}
                                disabled={isSavingDuca}
                                className="shrink-0 rounded-md p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-neutral-800"
                                title="Cancelar"
                              >
                                <X size={14} />
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleConfirmDucaEdit(id)}
                                disabled={isSavingDuca || !draftValue.trim()}
                                className="shrink-0 rounded-md p-1.5 text-emerald-600 hover:bg-emerald-50 disabled:opacity-40 dark:text-emerald-400 dark:hover:bg-emerald-500/10"
                                title="Guardar DUCA"
                              >
                                {isSavingDuca ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                              </button>
                            </div>
                          ) : (
                            <span className={`${ducasCellClasses} !py-0 !pr-0`}>
                              {option.label}
                            </span>
                          )}
                        </li>
                      );
                    })}
                    {isEditingAll && isAddingDuca && (
                      <li className="py-2">
                        <div className="flex items-center gap-1.5">
                          <input
                            value={newDucaValue}
                            onChange={(e) => setNewDucaValue(e.target.value)}
                            placeholder="Número de DUCA"
                            className="min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-2 py-1.5 text-[12px] font-mono text-slate-800 outline-none focus:border-cyan-500 dark:border-slate-600 dark:bg-[#1e2229] dark:text-slate-100"
                            disabled={isSavingNewDuca}
                            aria-label="Nueva DUCA"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setIsAddingDuca(false);
                              setNewDucaValue("");
                            }}
                            disabled={isSavingNewDuca}
                            className="shrink-0 rounded-md p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-neutral-800"
                            title="Cancelar"
                          >
                            <X size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleConfirmAddDuca()}
                            disabled={isSavingNewDuca || !newDucaValue.trim()}
                            className="shrink-0 rounded-md p-1.5 text-emerald-600 hover:bg-emerald-50 disabled:opacity-40 dark:text-emerald-400 dark:hover:bg-emerald-500/10"
                            title="Guardar DUCA"
                          >
                            {isSavingNewDuca ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                          </button>
                        </div>
                      </li>
                    )}
                  </ul>
                ) : (
                  <ul className={ducasListClasses}>
                    <li className={ducasEmptyCellClasses}>
                      Sin DUCAs registradas
                    </li>
                  </ul>
                )}
              </div>
            </div>
          )}

          <div className={`min-w-0 flex-1 grid grid-cols-1 gap-4 sm:grid-cols-2`}>
            <EditableField
              name="document_type"
              label="Tipo de documento"
              formMethods={formMethods}
              isEditing={isEditingAll}
              onEditStart={handleEditStart}
              onEditEnd={handleEditEnd}
              onConfirmUpdate={onFieldUpdate}
              allowEdit={false}
              missingMessage="Tipo no registrado"
              className={editableFieldInputClasses}
              options={TransportDocumentTypeOptions.map((o) => ({
                value: o.value,
                label: o.label,
              }))}
              placeholder="Seleccione tipo"
            />
            {showCustomsDeclaration && (
              <EditableField
                name="customs_decaration_number"
                label="Número de declaración"
                formMethods={formMethods}
                isEditing={isEditingAll}
                onEditStart={handleEditStart}
                onEditEnd={handleEditEnd}
                onConfirmUpdate={onFieldUpdate}
                allowEdit={false}
                allowEmptySubmit
                missingMessage="Declaración no registrada"
                className={editableFieldInputClasses}
              />
            )}
            {!showCustomsDeclaration && (
              <div className="hidden sm:block" />
            )}
            <EditableField
              name="custom_branch"
              label="Aduana de ingreso"
              formMethods={formMethods}
              isEditing={isEditingAll}
              onEditStart={handleEditStart}
              onEditEnd={handleEditEnd}
              onConfirmUpdate={onFieldUpdate}
              allowEdit={false}
              missingMessage="Aduana no registrada"
              className={editableFieldInputClasses}
              options={customBranchesOptions}
              placeholder="Seleccione aduana"
            />
            <EditableField
              name="country_of_origin"
              label="País de origen"
              formMethods={formMethods}
              isEditing={isEditingAll}
              onEditStart={handleEditStart}
              onEditEnd={handleEditEnd}
              onConfirmUpdate={onFieldUpdate}
              allowEdit={false}
              missingMessage="País no registrado"
              className={editableFieldInputClasses}
            />
            <EditableField
              name="seal_number"
              label="Número de marchamo"
              formMethods={formMethods}
              isEditing={isEditingAll}
              onEditStart={handleEditStart}
              onEditEnd={handleEditEnd}
              onConfirmUpdate={onFieldUpdate}
              allowEdit={false}
              missingMessage="Marchamo no registrado"
              className={editableFieldInputClasses}
            />
          </div>
        </div>
      ),
    },
    {
      id: "evidencias",
      label: "Evidencias",
      subtitle: "Fotografías de respaldo del ingreso vehicular.",
      icon: <Camera size={18} />,
      render: () => (
        <EvidenceManager
          initialEvidences={formValues.evidence_urls}
          onSave={
            onEvidenceUpdate
              ? async (toAdd, toDelete) => await onEvidenceUpdate(toAdd, toDelete)
              : undefined
          }
          onPreviewImage={setPreviewImage}
          globalEditing={isEditingAll}
        />
      ),
    },
    {
      id: "salidas",
      label: "Salidas / cronología",
      subtitle: "Registro de salida del vehículo y del contenedor.",
      icon: <Clock size={18} />,
      wide: true,
      render: () => (
        <div className={wideSectionFieldsClasses}>
          <EditableField
            name="vehicle_exit_date_time"
            label="Salida de vehículo"
            formMethods={formMethods}
            isEditing={false}
            onEditStart={handleEditStart}
            onEditEnd={handleEditEnd}
            onConfirmUpdate={onFieldUpdate}
            allowEdit={false}
            missingMessage="Salida no registrada"
            className={editableFieldInputClasses}
          />
          <EditableField
            name="container_exit_date_time"
            label="Salida de contenedor"
            formMethods={formMethods}
            isEditing={false}
            onEditStart={handleEditStart}
            onEditEnd={handleEditEnd}
            onConfirmUpdate={onFieldUpdate}
            allowEdit={false}
            missingMessage="Salida no registrada"
            className={editableFieldInputClasses}
          />
        </div>
      ),
    },
  ];

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        variant="default"
        size="7xl"
        {...({ hideHeader: true } as Record<string, unknown>)}
        panelClassName="flex h-[calc(100dvh-2rem)] max-h-[calc(100dvh-2rem)] flex-col overflow-hidden rounded-xl sm:!rounded-2xl !p-4 sm:!p-6 [&>div:first-of-type]:shrink-0"
        contentClassName="flex min-h-0 flex-1 flex-col overflow-hidden"
      >
        {isLoading || !detail ? (
          <div className="min-h-40 flex items-center justify-center py-8">
            <Loader title="Cargando detalle..." />
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            <ScrollArea contentClassName="pb-4">
              <div className="flex flex-col gap-5" aria-busy={isLoading}>
                <div className="pr-10">
                  <SectionHeader
                    title={
                      detail.reception_code
                        ? `Ingreso vehicular: ${detail.reception_code}`
                        : "Detalle del ingreso vehicular"
                    }
                    subtitle="Resumen del ingreso vehicular, vehículo, conductor, documentación aduanera, evidencias y salidas."
                  >
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-800 dark:text-slate-100">
                      <span>Código:</span>
                      <Badges
                        label={detail.reception_code || "Código no registrado"}
                        color="info"
                        className="bg-slate-100 text-slate-800 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 whitespace-nowrap"
                      />
                    </span>
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-800 dark:text-slate-100">
                      <span>Documento:</span>
                      <Badges
                        label={currentDocType || "Tipo no registrado"}
                        color="info"
                        className="bg-blue-100 text-blue-800 border border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800 whitespace-nowrap"
                      />
                    </span>
                  </SectionHeader>
                </div>

                <section className="w-full dark:bg-[#272b34] bg-white border border-slate-200 dark:border-neutral-700 shadow-sm rounded-xl">
                  <div className="p-4 sm:p-6">
                    <div className="mb-5 flex flex-wrap items-start justify-between gap-4 border-b border-slate-200/80 pb-4 dark:border-neutral-700">
                      <div className="min-w-0">
                        <span className="text-[11px]! font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                          Fecha de ingreso
                        </span>
                        <p className="m-0 mt-1 text-[18px] font-semibold tracking-tight text-slate-900 dark:text-slate-100 sm:text-[20px]">
                          {formValues.registration_date_time || "Fecha no registrada"}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-medium uppercase tracking-widest text-slate-500 dark:text-slate-400">
                          Estado
                        </span>
                        <Badges
                          label={statusLabel}
                          color={statusBadgeColor}
                          className="whitespace-nowrap"
                        />
                      </div>
                    </div>

                    <div className={detailSectionsGridClasses}>
                      {sections.map((section) => (
                        <section
                          key={section.id}
                          className={`${detailSectionCardClasses} ${section.wide ? "sm:col-span-2" : ""}`}
                        >
                          <div className="flex items-start gap-3">
                            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-500 dark:border-neutral-700 dark:bg-neutral-800 dark:text-slate-400">
                              {section.icon}
                            </span>
                            <div className="min-w-0 flex-1">
                              <SectionHeader
                                title={section.label}
                                subtitle={section.subtitle}
                              />
                            </div>
                          </div>
                          <div className="mt-4">{section.render()}</div>
                        </section>
                      ))}
                    </div>
                  </div>
                </section>
              </div>
            </ScrollArea>

            <div className="mt-3 flex shrink-0 flex-col-reverse gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-end dark:border-neutral-700">
              <Button
                type="button"
                size="giant"
                label="Cerrar"
                icon={<X size={16} />}
                ariaLabel="Cerrar detalle"
                onClick={onClose}
                className="w-full! rounded-md! px-6! text-[15px]! bg-slate-500! text-white! hover:bg-slate-600! sm:w-auto! dark:bg-slate-700! dark:hover:bg-slate-600!"
              />
              {isEditingAll ? (
                <Button
                  type="button"
                  size="giant"
                  label="Cancelar"
                  icon={<X size={16} />}
                  ariaLabel="Cancelar edición"
                  onClick={() => {
                    setIsEditingAll(false);
                  }}
                  className="w-full! rounded-md! px-6! text-[15px]! bg-slate-500! text-white! hover:bg-slate-600! sm:w-auto! dark:bg-slate-700! dark:hover:bg-slate-600!"
                />
              ) : (
                <Button
                  type="button"
                  size="giant"
                  label="Editar"
                  icon={<Pencil size={16} />}
                  ariaLabel="Editar detalle"
                  onClick={() => setIsEditingAll(true)}
                  className="w-full! rounded-md! px-6! text-[15px]! bg-alpac-primary-500! text-white! hover:bg-alpac-primary-600! sm:w-auto! dark:bg-alpac-primary-700! dark:hover:bg-alpac-primary-600!"
                />
              )}
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={!!previewImage}
        onClose={() => setPreviewImage(null)}
        title="Vista previa de evidencia"
        size="md"
      >
        {previewImage ? (
          <div className="flex justify-center items-center p-2 sm:p-4 bg-slate-900 rounded-md">
            <img
              src={previewImage}
              alt="Vista previa de la evidencia"
              className="max-w-full max-h-[80vh] object-contain rounded-md"
            />
          </div>
        ) : null}
      </Modal>
    </>
  );
}
