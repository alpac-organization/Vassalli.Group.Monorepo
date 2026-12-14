import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { Badges, Button, Modal, type Option } from "@alpac/design-system";
import { Pencil, X } from "lucide-react";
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
  sectionTitleClasses,
  detailSectionsGridClasses,
  detailSectionCardClasses,
  compactSectionFieldsClasses,
  wideSectionFieldsClasses,
  mobileOnlyScrollClasses,
} from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/access-control/components/movements-queue/components/movement-detail-modal/variants/global-variants";
import {
  isDucaDocumentType,
  mapDetailToFormValues,
  parseAdditionalData,
} from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/access-control/components/movements-queue/components/movement-detail-modal/utils/mapMovementDetail";
import { TransportUnit } from "@app/modules/warehouse/domain/enums/warehouse-managua/transport-unit";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useWarehouse } from "@app/modules/warehouse/ui/hooks/useWarehouse";
import {
  extractCustomBranches,
  type CustomBranch,
} from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/custom-branches-response";
import { DocumentEnum } from "@app/core/enums/document.enum";

const transportUnitOptions = Object.values(TransportUnit).map((unit) => ({
  value: unit.value,
  label: unit.label,
}));

const transportUnitInlineBadgeClasses =
  "h-8! min-h-8! px-2.5! py-1! rounded-full! bg-blue-100! dark:bg-blue-500/20! border-blue-200! dark:border-blue-500/40! text-blue-700! dark:text-blue-300! text-[12px]! flex! items-center! w-fit! max-w-full! whitespace-nowrap! shrink-0!";

const subsectionTitleClasses =
  "m-0! text-[11px]! font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400";

const documentLabelClasses =
  "text-[13px]! sm:text-[14px]! font-medium! text-white!";

const ducasScrollClasses =
  "aspect-square w-full max-w-[190px] mt-2 overflow-y-auto rounded-lg border border-slate-200/60 dark:border-neutral-700/60";

const ducasListClasses =
  "m-0 list-none divide-y divide-slate-200/60 p-0 dark:divide-neutral-700/60";

const ducasCellClasses =
  "break-all py-2.5 pr-3 text-[13px] font-medium tracking-tight text-slate-800 dark:text-slate-100";

const ducasEmptyCellClasses =
  "py-2.5 pr-3 text-[13px] font-medium tracking-tight text-slate-500 dark:text-slate-400";

type DetailSection = {
  id: string;
  label: string;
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
  onEvidenceUpdate,
}: MovementDetailModalProps) {
  void receptionId;
  const [_editingFields, setEditingFields] = useState<Record<string, boolean>>(
    {},
  );
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [isEditingAll, setIsEditingAll] = useState(false);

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
    }
  }, [isOpen]);

  const handleEditStart = (name: string) =>
    setEditingFields((prev) => ({ ...prev, [name]: true }));
  const handleEditEnd = (name: string) =>
    setEditingFields((prev) => ({ ...prev, [name]: false }));

  const sections: DetailSection[] = [
    {
      id: "unidad",
      label: "Unidad y contenedor",
      render: () => (
        <div className={compactSectionFieldsClasses}>
          <EditableField
            name="transport_unit"
            label=""
            formMethods={formMethods}
            isEditing={isEditingAll}
            onEditStart={handleEditStart}
            onEditEnd={handleEditEnd}
            onConfirmUpdate={onFieldUpdate}
            allowEdit={false}
            missingMessage="Unidad no registrada"
            className={transportUnitInlineBadgeClasses}
            options={transportUnitOptions}
            placeholder="Transporte"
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
                  missingMessage="Número de contenedor no registrado"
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
                  missingMessage="Placa de contenedor no registrada"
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
                  missingMessage="Chasis de contenedor no registrado"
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
      render: () => (
        <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-start">
          {!showCustomsDeclaration && (
            <div className="w-full min-w-0 sm:w-auto sm:shrink-0">
              <span className={documentLabelClasses}>DUCAs del ingreso</span>
              <div className={ducasScrollClasses}>
                {ducatOptions.length > 0 ? (
                  <ul className={ducasListClasses}>
                    {ducatOptions.map((option) => (
                      <li
                        key={String(option.value)}
                        className={ducasCellClasses}
                      >
                        {option.label}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <ul className={ducasListClasses}>
                    <li className={ducasEmptyCellClasses}>
                      DUCAs no registradas
                    </li>
                  </ul>
                )}
              </div>
            </div>
          )}

          <div className={`min-w-0 flex-1 ${compactSectionFieldsClasses}`}>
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
      render: () => (
        <EvidenceManager
          initialEvidences={formValues.evidence_urls}
          onSave={
            onEvidenceUpdate
              ? async (toAdd, toDelete) => await onEvidenceUpdate(toAdd, toDelete)
              : undefined
          }
          onPreviewImage={setPreviewImage}
        />
      ),
    },
    {
      id: "salidas",
      label: "Salidas / cronología",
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
        title={
          <span className="inline-flex w-full items-center justify-between gap-2">
            <span>Detalle del movimiento</span>
            <div className="flex flex-wrap items-center justify-end gap-2">
              <Badges
                label={`Código: ${detail?.reception_code || "Código no registrado"}`}
                color="gray"
                className="bg-slate-800! border! border-slate-700! text-slate-400!"
              />
              <Badges
                label={`Documento: ${currentDocType || "Tipo no registrado"}`}
                color="gray"
                className="bg-slate-800! border! border-slate-700! text-slate-400!"
              />
            </div>
          </span>
        }
        variant="info"
        size="5xl"
        panelClassName="max-md:max-h-[min(92dvh,56rem)]! md:max-h-none! flex! flex-col! max-md:overflow-hidden! md:overflow-visible! p-4! sm:p-6!"
      >
        {isLoading || !detail ? (
          <div className="min-h-40 flex items-center justify-center py-8">
            <Loader title="Cargando detalle..." />
          </div>
        ) : (
          <div className="flex flex-col flex-1 min-h-0 gap-4 max-md:overflow-hidden md:overflow-visible">
            <div className={`flex-1 min-h-0 ${mobileOnlyScrollClasses}`}>
              <div className="w-full max-w-full">
                <section className="w-full dark:bg-[#272b34] bg-white border border-slate-200 dark:border-neutral-700 shadow-sm rounded-xl">
                  <div className="p-4 sm:p-6">
                    <div className="mb-4 w-full max-w-[280px]">
                      <EditableField
                        name="registration_date_time"
                        label="Fecha de ingreso"
                        formMethods={formMethods}
                        isEditing={false}
                        onEditStart={handleEditStart}
                        onEditEnd={handleEditEnd}
                        onConfirmUpdate={onFieldUpdate}
                        allowEdit={false}
                        missingMessage="Fecha no registrada"
                        className={editableFieldInputClasses}
                      />
                    </div>

                    <div className={detailSectionsGridClasses}>
                      {sections.map((section) => (
                        <section
                          key={section.id}
                          className={`${detailSectionCardClasses} ${section.wide ? "sm:col-span-2" : ""}`}
                        >
                          <h3 className={sectionTitleClasses}>{section.label}</h3>
                          {section.render()}
                        </section>
                      ))}
                    </div>
                  </div>
                </section>
              </div>
            </div>

            <div className="shrink-0 flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-neutral-600">
              {isEditingAll ? (
                <Button
                  type="button"
                  size="medium"
                  label="Cancelar"
                  icon={<X size={16} />}
                  ariaLabel="Cancelar edición"
                  onClick={() => {
                    setIsEditingAll(false);
                  }}
                  className="text-[13px]! text-white! bg-slate-500! dark:bg-slate-700! hover:bg-slate-600! dark:hover:bg-slate-600!"
                />
              ) : (
                <Button
                  type="button"
                  size="medium"
                  label="Editar"
                  icon={<Pencil size={16} />}
                  ariaLabel="Editar detalle"
                  onClick={() => setIsEditingAll(true)}
                  className="text-[13px]! text-white! bg-blue-600! dark:bg-blue-700! hover:bg-blue-700! dark:hover:bg-blue-600!"
                />
              )}
              <Button
                type="button"
                size="medium"
                label="Cerrar"
                icon={<X size={16} />}
                ariaLabel="Cerrar detalle"
                onClick={onClose}
                className="text-[13px]! text-white! bg-slate-500! dark:bg-slate-700! hover:bg-slate-600! dark:hover:bg-slate-600!"
              />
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
