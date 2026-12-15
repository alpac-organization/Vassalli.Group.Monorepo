import { Dropdown, InputText, RadioButton } from "@alpac/design-system";
import type { ReactNode } from "react";
import {
  gateEntryInputClassName,
  gateEntryLabelClassName,
  gateEntrySectionTitleClassName,
} from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/access-control/components/gate-entry-modal/utils/gate-entry-modal.styles";
import type { VehicleDataStepProps } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/access-control/components/gate-entry-modal/components/vehicle-data/types/vehicle-data.props";
import {
  validateOnlyLettersWithAccentsAndDiacritics,
  isAlfaNumericValue,
} from "@app/shared/utils/string.utils";
import { useEffect, useMemo, useRef, useState } from "react";
import { DocumentEnum, type DocumentType } from "@app/core/enums/document.enum";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useWarehouse } from "@app/modules/warehouse/ui/hooks/useWarehouse";
import { TransportUnitOptions, normalizeTransportUnitValue } from "@app/modules/warehouse/domain/enums/warehouse-managua/transport-unit";
import { ImagePlus, X } from "lucide-react";
import { fileToBase64 } from "@app/shared/utils/fileToBase64";
import type { ImageOutput } from "@app/shared/components/image-uploader/image-uploader.types";
import {
  extractCustomBranches,
  type CustomBranch,
} from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/custom-branches-response";

type FormSectionProps = {
  title: string;
  description?: string;
  headerExtra?: ReactNode;
  children: ReactNode;
};

function FormSection({ title, description, headerExtra, children }: FormSectionProps) {
  return (
    <section className="min-w-0">
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col">
          <h4 className={gateEntrySectionTitleClassName}>{title}</h4>
          {description ? (
            <p className="m-0! text-[11px] leading-tight text-slate-500 dark:text-slate-400">
              {description}
            </p>
          ) : null}
        </div>
        {headerExtra ? <div className="shrink-0">{headerExtra}</div> : null}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 sm:gap-x-6 gap-y-4">
        {children}
      </div>
    </section>
  );
}

export function VehicleDataStep({
  register,
  setValue,
  watch,
  errors,
  documentType,
  onChangeDocumentType,
}: VehicleDataStepProps) {
  const [selectedDocumentType, setSelectedDocumentType] =
    useState<DocumentType>(documentType);
  const transportUnitId = watch("transportUnitId");
  const customBranchId = watch("customBranchId");
  const normalizedTransportUnit = normalizeTransportUnitValue(transportUnitId);
  const isVehicleUnit = normalizedTransportUnit === 4;
  const isContainerUnit =
    normalizedTransportUnit === 1 || normalizedTransportUnit === 3;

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

  useEffect(() => {
    setSelectedDocumentType(documentType);
  }, [documentType]);

  useEffect(() => {
    register("transportUnitId", {
      required: "Debe seleccionar una unidad de transporte.",
      validate: (value: string) =>
        Boolean(value?.trim()) || "Debe seleccionar una unidad de transporte.",
    });
    register("customBranchId", {
      required: "La Aduana de ingreso es obligatoria.",
      validate: (value: string) =>
        Boolean(value?.trim()) || "La Aduana de ingreso es obligatoria.",
    });
  }, [register]);

  const handleTransportUnitChange = (value: string | number) => {
    const id = String(value);

    setValue("transportUnitId", id, {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  const initialSealEvidence = watch("sealEvidence");
  const [sealEvidenceImages, setSealEvidenceImages] = useState<ImageOutput[]>(() => {
    if (!initialSealEvidence || !Array.isArray(initialSealEvidence)) return [];
    return initialSealEvidence.map((img) => ({
      id: typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : Date.now().toString(36) + Math.random().toString(36).substring(2),
      file: img.file ?? new File([""], "image.jpg", { type: img.contentType || "image/jpeg" }),
      base64: img.imageBase64,
      preview: img.file ? URL.createObjectURL(img.file) : "",
      contentType: img.contentType || img.file?.type || "image/jpeg",
    }));
  });

  const nativeInputRef = useRef<HTMLInputElement>(null);

  const handleNativeInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!files.length) return;

    const maxBytes = 5 * 1024 * 1024;
    const tooBig = files.find((f) => f.size > maxBytes);
    if (tooBig) {
      // reuse errors? set a local? We'll just ignore oversized
      return;
    }

    const remainingSlots = 5 - sealEvidenceImages.length;
    if (remainingSlots <= 0) return;

    const toProcess = files.slice(0, remainingSlots);

    const newImages = await Promise.all(
      toProcess.map(async (file) => {
        const result = await fileToBase64(file);
        const alignedFile = new File([file], result.file_name, {
          type: result.content_type,
          lastModified: file.lastModified,
        });
        return {
          id: typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : Date.now().toString(36) + Math.random().toString(36).substring(2),
          file: alignedFile,
          base64: result.image_base64,
          preview: URL.createObjectURL(file),
          contentType: result.content_type,
        };
      }),
    );

    const merged = [...sealEvidenceImages, ...newImages];
    setSealEvidenceImages(merged);
    const mappedImages = merged.map((img) => ({
      file: img.file,
      imageBase64: img.base64,
      contentType: img.contentType,
    }));
    setValue("sealEvidence", mappedImages, { shouldValidate: true, shouldDirty: true });
  };

  const handleRemoveImage = (id: string) => {
    const removed = sealEvidenceImages.find((item) => item.id === id);
    if (removed) URL.revokeObjectURL(removed.preview);
    const next = sealEvidenceImages.filter((item) => item.id !== id);
    setSealEvidenceImages(next);
    const mappedImages = next.map((img) => ({
      file: img.file,
      imageBase64: img.base64,
      contentType: img.contentType,
    }));
    setValue("sealEvidence", mappedImages, { shouldValidate: true, shouldDirty: true });
  };

  return (
    <div className="flex flex-col px-2">
      <FormSection
        title="Documento y aduana"
        description="Tipo de documento y datos de la aduana de ingreso."
        headerExtra={
          <div className="flex flex-row flex-wrap gap-3 sm:gap-4 items-center">
            <RadioButton
              label="DUCA"
              value={DocumentEnum.DUCA.value}
              checked={selectedDocumentType === DocumentEnum.DUCA}
              onChange={() => {
                setSelectedDocumentType(DocumentEnum.DUCA);
                onChangeDocumentType(DocumentEnum.DUCA);
              }}
            />
            <RadioButton
              label="Declaración Aduanera"
              value={DocumentEnum.CustomsDeclaration.value}
              checked={selectedDocumentType === DocumentEnum.CustomsDeclaration}
              onChange={() => {
                setSelectedDocumentType(DocumentEnum.CustomsDeclaration);
                onChangeDocumentType(DocumentEnum.CustomsDeclaration);
              }}
            />
          </div>
        }
      >
        <div className="min-w-0">
          <Dropdown
            label="Aduana de ingreso"
            appearance="dark"
            isRequired
            disabled={
              GetCustomBranches.isPending ||
              customBranchesOptions.length === 0
            }
            placeholder={
              GetCustomBranches.isPending
                ? "Cargando aduanas..."
                : "Seleccione una aduana"
            }
            options={customBranchesOptions}
            value={customBranchId || undefined}
            onChange={(value) => {
              setValue("customBranchId", String(value), {
                shouldValidate: true,
                shouldDirty: true,
              });
            }}
            error={errors.customBranchId?.message}
            labelClassName={gateEntryLabelClassName}
            className={`${gateEntryInputClassName} h-[42px]! sm:h-[46px]!`}
          />
        </div>

        <InputText
          label="País de origen"
          labelClassName={gateEntryLabelClassName}
          className={gateEntryInputClassName}
          placeholder="Ej. Nicaragua"
          isRequired
          {...register("countryOfOrigin", {
            required: "El país de procedencia es obligatorio.",
            setValueAs: (value: string) => value?.trim(),
            validate: {
              onlyLetters: (value: string) =>
                validateOnlyLettersWithAccentsAndDiacritics(value || "", true),
            },
          })}
          error={errors.countryOfOrigin?.message}
        />
      </FormSection>

      <div className="my-5 border-t border-slate-200 dark:border-neutral-700" />

      <FormSection
        title="Unidad y vehículo"
        description="Datos del vehículo y, si aplica, del contenedor."
      >
        <div className="min-w-0">
          <Dropdown
            label="Unidad de transporte"
            appearance="dark"
            isRequired
            placeholder="Seleccione una unidad"
            options={TransportUnitOptions}
            value={Number(transportUnitId)}
            onChange={handleTransportUnitChange}
            error={errors.transportUnitId?.message}
            labelClassName={gateEntryLabelClassName}
            className={`${gateEntryInputClassName} h-[42px]! sm:h-[46px]!`}
          />
        </div>

        <InputText
          label="Placa del vehículo"
          labelClassName={gateEntryLabelClassName}
          className={gateEntryInputClassName}
          placeholder="Ej. M 123456"
          isRequired
          {...register("plateNumber", {
            required: "El número de placa es obligatorio.",
            setValueAs: (value: string) => value?.trim(),
            validate: (value: string) => {
              if (!isAlfaNumericValue(value)) {
                return "Digite un número de placa válido.";
              }
              return true;
            },
          })}
          error={errors.plateNumber?.message}
        />

        <InputText
          label="Chasis del vehículo"
          labelClassName={gateEntryLabelClassName}
          className={gateEntryInputClassName}
          placeholder="Ej. 1HGCM82633A123456"
          {...register("trailerChassis", {
            setValueAs: (value: string) => value?.trim(),
            validate: (value: string) => {
              if (!value?.trim()) return true;
              if (!isAlfaNumericValue(value)) {
                return "Digite un número de chasis/remolque válido.";
              }
              return true;
            },
          })}
          error={errors.trailerChassis?.message}
        />

        {isContainerUnit ? (
          <>
            <InputText
              label="Número del contenedor"
              labelClassName={gateEntryLabelClassName}
              className={gateEntryInputClassName}
              placeholder="Ej. MSCU1234567"
              {...register("containerNumber", {
                setValueAs: (value: string) => value?.trim(),
                validate: (value: string) => {
                  if (!value?.trim()) return true;
                  if (!isAlfaNumericValue(value)) {
                    return "Digite un número de contenedor válido.";
                  }
                  return true;
                },
              })}
              error={errors.containerNumber?.message}
            />

            <InputText
              label="Placa del contenedor"
              labelClassName={gateEntryLabelClassName}
              className={gateEntryInputClassName}
              placeholder="Ej. C-123456"
              {...register("containerPlateNumber", {
                setValueAs: (value: string) => value?.trim(),
                validate: (value: string) => {
                  if (!value?.trim()) return true;
                  if (!isAlfaNumericValue(value)) {
                    return "Digite una placa de contenedor válida.";
                  }
                  return true;
                },
              })}
              error={errors.containerPlateNumber?.message}
            />

            <InputText
              label="Chasis del contenedor"
              labelClassName={gateEntryLabelClassName}
              className={gateEntryInputClassName}
              placeholder="Ej. ABC1234567890"
              {...register("containerChassisNumber", {
                setValueAs: (value: string) => value?.trim(),
                validate: (value: string) => {
                  if (!value?.trim()) return true;
                  if (!isAlfaNumericValue(value)) {
                    return "Digite un chasis de contenedor válido.";
                  }
                  return true;
                },
              })}
              error={errors.containerChassisNumber?.message}
            />
          </>
        ) : null}
      </FormSection>

      <div className="my-5 border-t border-slate-200 dark:border-neutral-700" />

      <FormSection
        title="Conductor"
        description="Identificación del conductor y de la empresa transportista."
      >
        <InputText
          label="Nombre del conductor"
          labelClassName={gateEntryLabelClassName}
          className={gateEntryInputClassName}
          placeholder="Ej. Juan Pérez López"
          isRequired
          {...register("driverName", {
            required: "El nombre del conductor es obligatorio.",
            setValueAs: (value: string) => value?.trim(),
            validate: {
              onlyLetters: (value: string) =>
                validateOnlyLettersWithAccentsAndDiacritics(value || "", true),
            },
          })}
          error={errors.driverName?.message}
        />

        <InputText
          label="Código de licencia"
          labelClassName={gateEntryLabelClassName}
          className={gateEntryInputClassName}
          placeholder="Ej. 001-010190-0001A"
          isRequired
          {...register("driverLicense", {
            required: "La licencia del conductor es obligatoria.",
            setValueAs: (value: string) => value?.trim(),
            validate: (value: string) => {
              if (!isAlfaNumericValue(value)) {
                return "Digite un número de licencia válido.";
              }
              return true;
            },
          })}
          error={errors.driverLicense?.message}
        />

        <InputText
          label="Empresa transportista"
          labelClassName={gateEntryLabelClassName}
          className={gateEntryInputClassName}
          placeholder="Ej. Transportes El Sol S.A."
          isRequired={!isVehicleUnit}
          {...register("transportCompany", {
            setValueAs: (value: string) => value?.trim(),
            validate: {
              requiredForUnit: (value: string) => {
                if (
                  normalizeTransportUnitValue(watch("transportUnitId")) !== 4 &&
                  !value?.trim()
                ) {
                  return "La empresa transportista es requerida.";
                }
                return true;
              },
              onlyLetters: (value: string) => {
                if (!value?.trim()) return true;
                return validateOnlyLettersWithAccentsAndDiacritics(value, true);
              },
            },
          })}
          error={errors.transportCompany?.message}
        />
      </FormSection>

      <div className="my-5 border-t border-slate-200 dark:border-neutral-700" />

      <FormSection
        title="Precinto y evidencia"
        description="Número de marchamo y fotos de respaldo."
      >
        <div className="min-w-0">
          <InputText
            label="Numero de marchamo"
            labelClassName={gateEntryLabelClassName}
            className={gateEntryInputClassName}
            placeholder="Ej. 987654"
            isRequired={!isVehicleUnit}
            {...register("sealNumber", {
              setValueAs: (value: string) => value?.trim(),
              validate: {
                requiredForUnit: (value: string) => {
                  if (
                    normalizeTransportUnitValue(watch("transportUnitId")) !== 4 &&
                    !value?.trim()
                  ) {
                    return "El número de marchamo es obligatorio.";
                  }
                  return true;
                },
                alfaNumeric: (value: string) => {
                  if (!value?.trim()) return true;
                  if (!isAlfaNumericValue(value)) {
                    return "Digite un número de marchamo válido.";
                  }
                  return true;
                },
              },
            })}
            error={errors.sealNumber?.message}
          />
        </div>

        <div className="min-w-0 flex flex-col gap-2">
          <span className={gateEntryLabelClassName}>Evidencia</span>
          <button
            type="button"
            onClick={() => nativeInputRef.current?.click()}
            className="inline-flex h-[42px] sm:h-[46px] items-center justify-center gap-2 rounded-md border-2 border-dashed border-slate-300 px-3 text-sm text-slate-600 transition-colors hover:border-alpac-primary-400 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800/50"
          >
            <ImagePlus size={18} />
            Agregar imagen
          </button>
          {errors.sealEvidence?.message ? (
            <p className="text-[13px] text-red-500 dark:text-red-400" role="alert">
              {errors.sealEvidence?.message}
            </p>
          ) : null}
        </div>

        <input
          ref={nativeInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleNativeInputChange}
          className="hidden"
          aria-label="Seleccionar imágenes"
        />
      </FormSection>

      {sealEvidenceImages.length > 0 ? (
        <div className="mt-5 border-t border-slate-200 pt-4 dark:border-neutral-700 min-w-0 sm:col-span-2 lg:col-span-3">
          <div className="grid grid-cols-3 gap-3">
            {sealEvidenceImages.map((item) => (
              <div
                key={item.id}
                className="relative overflow-hidden rounded-md border border-slate-200 dark:border-slate-600 group cursor-pointer"
              >
                <img
                  src={item.preview}
                  alt="Adjunto"
                  className="h-24 w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveImage(item.id)}
                  className="absolute top-1 right-1 rounded-full bg-black/60 p-1 text-white transition-colors hover:bg-black/80"
                  aria-label="Eliminar imagen"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
