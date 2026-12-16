import { useEffect, useState } from "react";
import type { FieldValues } from "react-hook-form";
import { Check, Loader2, Pencil, X } from "lucide-react";
import { InputText, Dropdown } from "@alpac/design-system";
import type { AccessControlEditableFieldProps } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/access-control/components/movements-queue/components/movement-detail-modal/types/editable-field.types";
import {
  isValueMissing,
  missingDataInInputClassName,
} from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/access-control/utils/field-missing";

function formatValueForSubmit(value: unknown): string {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }
  return String(value ?? "");
}

const detailLabelClasses =
  "ml-0.5! text-[11px]! font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400";

export function EditableField<TFieldValues extends FieldValues>({
  name,
  label,
  type = "text",
  className = "",
  valueClassName = "",
  validation = {},
  formMethods,
  isEditing,
  onEditStart,
  onEditEnd,
  onConfirmUpdate,
  missingMessage = "No registrado",
  allowEdit = true,
  allowEmptySubmit = false,
  options,
  placeholder,
  compact = false,
  ariaLabel,
}: AccessControlEditableFieldProps<TFieldValues>) {
  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = formMethods;

  const [originalValue, setOriginalValue] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (isEditing) {
      setOriginalValue(formatValueForSubmit(currentValue));
      if (isMissing) {
        setValue(name, "" as never, { shouldDirty: false });
      }
      onEditStart(String(name));
    }
  }, [isEditing]);

  const currentValue = watch(name);
  const errorMessage = errors[name]?.message as string | undefined;
  const isMissing = isValueMissing(currentValue);
  const showMissingStyle = !isEditing && isMissing;

  const handleStart = () => {
    setOriginalValue(formatValueForSubmit(currentValue));
    if (isMissing) {
      setValue(name, "" as never, { shouldDirty: false });
    } else if (options && selectedOption) {
      setValue(name, selectedOption.value as never, { shouldDirty: false });
    }
    onEditStart(String(name));
  };

  const revertToOriginal = () => {
    setValue(name, originalValue as never, {
      shouldValidate: true,
      shouldDirty: true,
    });
    onEditEnd(String(name));
  };

  const handleCancel = () => {
    revertToOriginal();
  };

  const handleConfirm = async () => {
    const empty =
      typeof currentValue === "string"
        ? currentValue.trim() === ""
        : isValueMissing(currentValue);
    if (empty && !allowEmptySubmit) return;

    const isValid = await formMethods.trigger(name);
    if (!isValid) return;

    setIsUpdating(true);
    try {
      await onConfirmUpdate(name, formatValueForSubmit(currentValue));
      onEditEnd(String(name));
    } catch {
      revertToOriginal();
    } finally {
      setIsUpdating(false);
    }
  };
  const isConfirmDisabled =
    isUpdating ||
    (!allowEmptySubmit &&
      typeof currentValue === "string" &&
      currentValue.trim() === "");

  const inputClassBase = `transition-all! duration-200! dark:bg-[#1e2229]! dark:border-slate-600/50! dark:px-3!
                          focus:dark:border-cyan-500/60! focus:dark:ring-2! focus:dark:ring-cyan-500/20!
                          disabled:dark:bg-[#1e2229]! disabled:dark:border-slate-700/50! disabled:px-3! disabled:opacity-100! disabled:shadow-none! disabled:font-medium!
                          min-w-0 w-full max-w-full`;

  const valueToneClasses = showMissingStyle
    ? missingDataInInputClassName
    : "text-slate-800 dark:text-white!";

  const valueClasses = showMissingStyle ? "" : valueClassName;

  const selectedOption = options?.find(
    (o) =>
      String(o.value).toLowerCase() === String(currentValue).toLowerCase() ||
      (typeof currentValue === "string" &&
        currentValue.trim() !== "" &&
        (o.label.trim().toLowerCase() === currentValue.trim().toLowerCase() ||
          (String(o.value) === "CustomsDeclaration" &&
            currentValue.toLowerCase().includes("aduan")) ||
          (String(o.value) === "DUCA" &&
            currentValue.toLowerCase().includes("duca")))),
  );
  const displayValue = showMissingStyle
    ? missingMessage
    : selectedOption ? selectedOption.label : formatValueForSubmit(currentValue);

  return (
    <div className="flex min-w-0 flex-col gap-2 w-full max-w-full">
      <div className="flex min-w-0 items-start gap-2 sm:gap-2.5">
        <div className={`min-w-0 relative ${compact ? "w-auto shrink-0" : "flex-1"}`}>
          {isEditing ? (
            options ? (
              <Dropdown
                label={label}
                labelClassName={detailLabelClasses}
                appearance="dark"
                disabled={isUpdating}
                options={options}
                value={selectedOption ? selectedOption.value : undefined}
                placeholder={placeholder}
                onChange={(value) => setValue(name, value as never, { shouldDirty: true, shouldValidate: true })}
                className={`${inputClassBase} ${className} h-[42px]! sm:h-[46px]! px-3!`}
              />
            ) : (
              <InputText
                label={label}
                labelClassName={detailLabelClasses}
                type={type}
                disabled={isUpdating}
                editable={false}
                error={errorMessage}
                className={`${inputClassBase} ${className} text-slate-800 dark:text-white!`}
                {...register(name, validation)}
              />
            )
          ) : (
            <div className="flex flex-col gap-1.5 w-full max-w-full box-border">
              {label ? (
                <span className={detailLabelClasses}>
                  {label}
                </span>
              ) : null}
              <div
                role="text"
                aria-label={ariaLabel ? `${ariaLabel}: ${displayValue}` : label ? `${label}: ${displayValue}` : String(displayValue)}
                className={`flex items-start w-full box-border min-h-12 py-2.5 px-1 text-[13px] font-semibold leading-snug ${className} ${valueToneClasses} ${valueClasses}`}
              >
                <span className="min-w-0 w-full whitespace-normal wrap-break-word leading-snug">
                  {displayValue}
                </span>
              </div>
            </div>
          )}
        </div>

        {allowEdit && (
          <div className="flex shrink-0 gap-2 mt-[24px] sm:mt-[26px]">
            {!isEditing ? (
              <button
                type="button"
                onClick={handleStart}
                title="Editar campo"
                className="h-[42px] w-[42px] sm:h-[46px] sm:w-[46px] flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700/50 bg-white dark:bg-[#1e2229] text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-white hover:border-cyan-300 dark:hover:border-blue-600 hover:bg-cyan-50 dark:hover:bg-cyan-500/10 transition-all duration-200"
              >
                <Pencil size={16} />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={isUpdating}
                  title="Cancelar"
                  className="h-[42px] w-[42px] sm:h-[46px] sm:w-[46px] flex items-center justify-center rounded-lg border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-500/20 hover:border-red-300 transition-all duration-200"
                >
                  <X size={16} />
                </button>
                <button
                  type="button"
                  onClick={handleConfirm}
                  disabled={isConfirmDisabled}
                  title="Confirmar"
                  className="h-[42px] w-[42px] sm:h-[46px] sm:w-[46px] flex items-center justify-center rounded-lg border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 disabled:opacity-40 transition-all duration-200"
                >
                  {isUpdating ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Check size={16} />
                  )}
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
