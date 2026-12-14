import { useEffect, useState } from "react";
import { InputText } from "@alpac/design-system";
import {
  gateEntryInputClassName,
  gateEntryLabelClassName,
} from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/access-control/components/gate-entry-modal/utils/gate-entry-modal.styles";
import type { CustomsDeclarationProps } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/access-control/components/gate-entry-modal/components/customs-declaration/customs-declaration.types";
import { isAlfaNumericValue } from "@app/shared/utils/string.utils";
import {
  isWithinTimeWindows,
  TIME_ZONES,
} from "@app/shared/utils/date.utils";

const CUSTOMS_DECLARATION_WINDOWS = [
  { start: "17:00", end: "08:00" },
  { start: "12:00", end: "13:00" },
];

const CUSTOMS_INFO_FIELDS = [
  "totalWeight",
  "packages",
  "product",
  "observations",
] as const;

export function CustomsDeclaration({
  register,
  errors,
  setValue,
  clearErrors,
}: CustomsDeclarationProps) {
  const [canSendCustomsInfo, setCanSendCustomsInfo] = useState(() =>
    isWithinTimeWindows(TIME_ZONES.MANAGUA, CUSTOMS_DECLARATION_WINDOWS),
  );

  useEffect(() => {
    const evaluateWindow = () =>
      setCanSendCustomsInfo(
        isWithinTimeWindows(TIME_ZONES.MANAGUA, CUSTOMS_DECLARATION_WINDOWS),
      );

    evaluateWindow();
    const intervalId = window.setInterval(evaluateWindow, 30_000);
    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    if (canSendCustomsInfo) return;

    CUSTOMS_INFO_FIELDS.forEach((field) => {
      setValue(field, "", { shouldValidate: false, shouldDirty: false });
    });
    clearErrors([...CUSTOMS_INFO_FIELDS]);
  }, [canSendCustomsInfo, setValue, clearErrors]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 sm:gap-x-8 gap-y-4 sm:gap-y-3 px-2 pt-3 sm:pt-4">
      <InputText
        label="Número de declaración"
        labelClassName={gateEntryLabelClassName}
        className={gateEntryInputClassName}
        isRequired
        placeholder="Ingrese declaración"
        {...register("customsDeclarationNumber", {
          required: "El número de declaración es obligatorio.",
          setValueAs: (value: string) => value?.trim(),
          validate: (value: string) => {
            if (!isAlfaNumericValue(value)) {
              return "Digite un número de declaración válido.";
            }
            return true;
          },
        })}
        error={errors.customsDeclarationNumber?.message}
      />

      {canSendCustomsInfo ? (
        <>
          <InputText
            label="Peso total (kg)"
            labelClassName={gateEntryLabelClassName}
            className={gateEntryInputClassName}
            type="number"
            step="any"
            placeholder="Ingrese peso total"
            {...register("totalWeight", {
              setValueAs: (value: string) => value?.trim(),
              validate: (value: string, formValues) => {
                const hasWeight = Boolean(value?.trim());
                const hasPackages = Boolean(
                  String(formValues.packages ?? "").trim(),
                );
                if (!hasWeight && hasPackages) {
                  return "El peso total es obligatorio cuando indica bultos.";
                }
                if (!hasWeight) return true;
                const parsed = Number(value);
                if (Number.isNaN(parsed) || parsed <= 0) {
                  return "El peso total debe ser mayor a 0.";
                }
                return true;
              },
            })}
            error={errors.totalWeight?.message}
          />

          <InputText
            label="Paquetes / Bultos"
            labelClassName={gateEntryLabelClassName}
            className={gateEntryInputClassName}
            type="number"
            placeholder="Cantidad de bultos"
            {...register("packages", {
              setValueAs: (value: string) => value?.trim(),
              validate: (value: string, formValues) => {
                const hasPackages = Boolean(value?.trim());
                const hasWeight = Boolean(
                  String(formValues.totalWeight ?? "").trim(),
                );
                if (!hasPackages && hasWeight) {
                  return "La cantidad de bultos es obligatoria cuando indica peso.";
                }
                if (!hasPackages) return true;
                const parsed = Number(value);
                if (Number.isNaN(parsed) || parsed <= 0) {
                  return "Ingrese una cantidad válida mayor a 0.";
                }
                return true;
              },
            })}
            error={errors.packages?.message}
          />

          <InputText
            label="Descripción del producto"
            labelClassName={gateEntryLabelClassName}
            className={gateEntryInputClassName}
            placeholder="Descripción del producto"
            {...register("product", {
              setValueAs: (value: string) => value?.trim(),
            })}
            error={errors.product?.message}
          />

          <InputText
            label="Observaciones"
            labelClassName={gateEntryLabelClassName}
            className={gateEntryInputClassName}
            placeholder="Observaciones adicionales"
            {...register("observations", {
              setValueAs: (value: string) => value?.trim(),
            })}
            error={errors.observations?.message}
          />
        </>
      ) : null}
    </div>
  );
}
