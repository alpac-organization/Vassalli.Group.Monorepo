import { useMemo, useState } from "react";
import dayjs from "dayjs";
import { Controller, useForm } from "react-hook-form";
import { FileText, FilterX } from "lucide-react";
import {
  Button,
  DatePicker,
  Dropdown,
  InputText,
  Modal,
  type DatePickerValue,
} from "@alpac/design-system";

import { warehouseHttpHandler } from "@app/core/adapters";
import { Loader } from "@app/shared/components/loaders/loader";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { PurchaseServices } from "@app/modules/purchasing/infrastructure/services/purchase/PurchaseServices";
import {
  PurchaseRequestStatusOptions,
  type PurchaseRequestStatusType,
} from "@app/modules/purchasing/domain/enums/purchase-request-status.enum";
import {
  dropdownClassName,
  inputClassName,
  labelClassName,
} from "@app/modules/purchasing/ui/pages/supplier/utils/style";

const purchaseServices = new PurchaseServices(warehouseHttpHandler);

interface TimingsReportFormValues {
  from: DatePickerValue | null;
  to: DatePickerValue | null;
  status: PurchaseRequestStatusType | "";
  code: string;
}

const DEFAULT_VALUES: TimingsReportFormValues = {
  from: null,
  to: null,
  status: "",
  code: "",
};

const toApiDate = (value: DatePickerValue | null): string | undefined => {
  if (!value) return undefined;
  const raw = typeof value === "object" && "$d" in value ? value.$d : value;
  const parsed = dayjs(raw as dayjs.ConfigType);
  return parsed.isValid() ? parsed.format("YYYY-MM-DD") : undefined;
};

export interface PurchaseRequestTimingsReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRequestSuccess?: (message: string) => void;
  onRequestError?: (message: string) => void;
}

export function PurchaseRequestTimingsReportModal({
  isOpen,
  onClose,
  onRequestSuccess,
  onRequestError,
}: PurchaseRequestTimingsReportModalProps) {
  const { companyId, moduleCode } = useUserStore();
  const [isGenerating, setIsGenerating] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const { control, handleSubmit, register, reset } =
    useForm<TimingsReportFormValues>({
      defaultValues: DEFAULT_VALUES,
    });

  const statusOptions = useMemo(
    () => [
      { value: "", label: "Todos" },
      ...PurchaseRequestStatusOptions.map((item) => ({
        value: item.textValue,
        label: item.label.trim(),
      })),
    ],
    [],
  );

  const handleClear = () => {
    setFormError(null);
    reset(DEFAULT_VALUES);
  };

  const handleClose = () => {
    if (isGenerating) return;
    setFormError(null);
    onClose();
  };

  const onSubmit = async (values: TimingsReportFormValues) => {
    const fromDate = toApiDate(values.from);
    const toDate = toApiDate(values.to);

    if (fromDate && toDate && dayjs(fromDate).isAfter(dayjs(toDate), "day")) {
      setFormError("La fecha de inicio no puede ser mayor que la fecha fin.");
      return;
    }

    setFormError(null);
    setIsGenerating(true);

    try {
      const blob = await purchaseServices.GetPurchaseRequestTimingsReportPdf({
        company_id: companyId,
        module_code: moduleCode,
        from: fromDate,
        to: toDate,
        status: values.status || undefined,
        code: values.code.trim() || undefined,
      });

      const pdfBlob = new Blob([blob], { type: "application/pdf" });
      const url = URL.createObjectURL(pdfBlob);
      window.open(url, "_blank");
      setTimeout(() => URL.revokeObjectURL(url), 60_000);

      onRequestSuccess?.("Reporte de tiempos de requisiciones generado correctamente.");
      onClose();
    } catch {
      onRequestError?.("Error al generar el reporte de tiempos de requisiciones.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Reporte de tiempos de requisiciones"
      description="Filtra por período, estado o código de requisición para generar el reporte PDF de tiempos por etapa."
      size="3xl"
      variant="form"
    >
      {isGenerating && (
        <Loader title="Generando reporte PDF de tiempos de requisiciones..." />
      )}

      <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="w-full">
            <Controller
              name="from"
              control={control}
              render={({ field }) => (
                <DatePicker
                  label="Fecha de inicio"
                  labelAbove
                  format="DD/MM/YYYY"
                  value={field.value}
                  onChange={(value) => {
                    field.onChange(value);
                    setFormError(null);
                  }}
                  labelClassName={labelClassName}
                  className={dropdownClassName}
                />
              )}
            />
          </div>

          <div className="w-full">
            <Controller
              name="to"
              control={control}
              render={({ field }) => (
                <DatePicker
                  label="Fecha fin"
                  labelAbove
                  format="DD/MM/YYYY"
                  value={field.value}
                  onChange={(value) => {
                    field.onChange(value);
                    setFormError(null);
                  }}
                  labelClassName={labelClassName}
                  className={dropdownClassName}
                />
              )}
            />
          </div>

          <div className="w-full">
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <Dropdown
                  label="Estado"
                  value={field.value ?? ""}
                  options={statusOptions}
                  onChange={(value) =>
                    field.onChange(
                      (value ? String(value) : "") as PurchaseRequestStatusType | "",
                    )
                  }
                  placeholder="Todos"
                  appearance="dark"
                  labelClassName={labelClassName}
                  className={dropdownClassName}
                />
              )}
            />
          </div>

          <div className="w-full">
            <InputText
              label="Código de requisición"
              placeholder="Ej. REQ-ALP-CTO-001"
              className={inputClassName}
              labelClassName={labelClassName}
              {...register("code")}
            />
          </div>
        </div>

        {formError && (
          <p className="m-0 text-[13px] text-red-500 dark:text-red-400" role="alert">
            {formError}
          </p>
        )}

        <div className="flex w-full flex-col gap-3 sm:flex-row sm:justify-end sm:gap-4">
          <Button
            icon={<FileText size={16} />}
            type="submit"
            size="giant"
            disabled={isGenerating}
            isLoading={isGenerating}
            className="w-full! rounded-md! bg-alpac-primary-500! text-[15px]! text-white! dark:bg-alpac-primary-700! sm:w-auto!"
            label="Generar PDF"
          />
          <Button
            icon={<FilterX size={15} />}
            type="button"
            size="giant"
            disabled={isGenerating}
            className="w-full! rounded-md! bg-slate-500! text-[15px]! text-white! dark:bg-slate-700! sm:w-auto!"
            label="Limpiar"
            onClick={handleClear}
          />
        </div>
      </form>
    </Modal>
  );
}
