import { useCallback, useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Alert,
  Badges,
  Button,
  DataTable,
  DatePicker,
  InputText,
  Modal,
  ScrollArea,
  Textarea,
} from "@alpac/design-system";

import { Loader } from "@app/shared/components/loaders/loader";
import { ImageUploader } from "@app/shared/components/image-uploader/image-uploader";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useInventoryEntries } from "@app/modules/Inventory/ui/hooks/useInventoryEntries";
import { EntryStatus } from "@app/core/enums/entry-status.enum";
import { toApiDate } from "@app/shared/utils/date.utils";
import { formatCurrency } from "@app/shared/utils/currency.utils";
import {
  inputClassName,
  labelClassName,
} from "@app/modules/purchasing/ui/pages/supplier/utils/style";
import {
  buttonActionClass,
  buttonCancelClass,
} from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/access-control/components/generate-exit-modal/utils/style.exit-modal";

import {
  BADGE_COLORS,
  COMPACT_BADGE_CLASS,
} from "../entradas-detail-modal/entradas-detail-modal.constants";
import { formatQuantity } from "../entradas-detail-modal/entradas-detail-modal.utils";
import {
  MAX_INVOICE_NUMBER_LENGTH,
  MAX_OBSERVATIONS_LENGTH,
  resolveEntryItemCostCenterId,
  validateEvidenceImages,
  validateInvoiceDate,
  validateInvoiceNumber,
  validateObservations,
  validateRegisterEntryForm,
} from "./entradas-register-modal.rules";
import type { EntradasRegisterModalProps } from "./entradas-register-modal.types";

import type { DatePickerValue, TableColumn } from "@alpac/design-system";
import type { ImageOutput } from "@app/shared/components/image-uploader/image-uploader.types";
import type { InventoryEntryItemDetail } from "@app/modules/Inventory/domain/api-contract/responses/inventory-entries.response";

const MAX_EVIDENCE_IMAGES = 5;
const ITEMS_TABLE_WRAPPER_CLASS =
  "[&>div]:h-auto [&>div]:flex-none [&_th]:px-4 [&_td]:px-4 [&_th]:py-3 [&_td]:py-3 [&_th:nth-child(1)]:w-px [&_th:nth-child(2)]:w-px [&_th:nth-child(3)]:w-px";

interface RegisterEntryFormValues {
  invoice_number: string;
  invoice_date: DatePickerValue | null;
  observations: string;
  evidence_images: ImageOutput[];
}

const REGISTER_ENTRY_ITEMS_COLUMNS: TableColumn<InventoryEntryItemDetail>[] = [
  {
    key: "product_code",
    label: "Código de producto",
    render: (item) =>
      item.product_code ? (
        <Badges
          label={item.product_code.toUpperCase()}
          color={BADGE_COLORS.product}
          className={COMPACT_BADGE_CLASS}
        />
      ) : (
        <span className="text-sm text-slate-400 dark:text-slate-500">—</span>
      ),
  },
  {
    key: "product_name",
    label: "Producto",
    render: (item) => (
      <span className="block w-max max-w-[15rem] whitespace-normal text-sm font-medium text-slate-800 [overflow-wrap:anywhere] dark:text-slate-100">
        {item.product_name ?? item.product_code ?? "—"}
      </span>
    ),
  },
  {
    key: "category_name",
    label: "Categoría",
    render: (item) => {
      const categoryLabel = item.category_name?.trim() || item.category?.name?.trim() || null;
      return categoryLabel ? (
        <Badges
          label={categoryLabel}
          color={BADGE_COLORS.request}
          className={COMPACT_BADGE_CLASS}
        />
      ) : (
        <span className="text-sm text-slate-400 dark:text-slate-500">—</span>
      );
    },
  },
  {
    key: "quantity",
    label: "Cantidad",
    render: (item) => (
      <span className="inline-block whitespace-nowrap text-left text-sm font-medium tabular-nums text-slate-700 dark:text-slate-200">
        {formatQuantity(
          item.quantity,
          item.unit_measure_name ?? item.unit_measure_symbol,
        )}
      </span>
    ),
  },
  {
    key: "unit_price",
    label: "Costo unitario",
    render: (item) => (
      <span className="inline-block whitespace-nowrap text-left text-sm tabular-nums text-slate-700 dark:text-slate-200">
        {formatCurrency(item.unit_price)}
      </span>
    ),
  },
  {
    key: "subtotal",
    label: "Total",
    render: (item) => (
      <span className="inline-block whitespace-nowrap text-left text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100">
        {formatCurrency((Number(item.quantity) || 0) * (Number(item.unit_price) || 0))}
      </span>
    ),
  },
  {
    key: "cost_center",
    label: "Centro de costo",
    render: (item) => {
      const info = item.cost_center_information;
      const name = info?.cost_center_name ?? null;
      const code =
        info?.cost_center_code !== null && info?.cost_center_code !== undefined
          ? String(info.cost_center_code)
          : null;
      const label = name ?? code;

      if (!label) {
        return (
          <Badges
            label="Sin centro asociado"
            color={BADGE_COLORS.neutral}
            className={COMPACT_BADGE_CLASS}
          />
        );
      }

      return (
        <span
          className="inline-flex whitespace-nowrap"
          title={info?.description ?? label}
        >
          <Badges
            label={label}
            color={BADGE_COLORS.costCenter}
            className={COMPACT_BADGE_CLASS}
          />
        </span>
      );
    },
  },
];

export const EntradasRegisterModal = function (props: EntradasRegisterModalProps) {
  const {
    isOpen,
    entry,
    canAnnul = false,
    onClose,
    onRegistered,
    onRequestAnnul,
    onError,
  } = props;
  const { companyId, moduleCode } = useUserStore();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterEntryFormValues>({
    mode: "all",
    reValidateMode: "onChange",
    defaultValues: {
      invoice_number: "",
      invoice_date: null,
      observations: "",
      evidence_images: [],
    },
  });

  const { GetInventoryEntryDetailQuery, RegisterInventoryEntry } = useInventoryEntries({
    payloadGetInventoryEntryDetailRequest:
      isOpen && entry
        ? {
            company_id: companyId,
            module_code: moduleCode,
            inventory_entry_id: entry.inventory_entry_id,
          }
        : undefined,
  });

  const detail = GetInventoryEntryDetailQuery.data ?? null;
  const items = useMemo(() => detail?.items ?? [], [detail?.items]);
  const entryType = detail?.entry_type ?? entry?.entry_type;
  const isAdjustmentEntry = entryType === "InventoryAdjustment";
  const isReturnEntry = entryType === "Return" || isAdjustmentEntry;
  const isLoadingDetail =
    GetInventoryEntryDetailQuery.isPending || GetInventoryEntryDetailQuery.isFetching;

  const hasUnassignedCostCenter = useMemo(
    () =>
      items.some((item) =>
        isReturnEntry
          ? !resolveEntryItemCostCenterId(item)
          : !item.purchase_order_item_id || !resolveEntryItemCostCenterId(item),
      ),
    [items, isReturnEntry],
  );

  const handleClose = () => {
    if (RegisterInventoryEntry.isPending) return;
    onClose();
  };

  const onSubmit = useCallback(async (values: RegisterEntryFormValues) => {
    if (!entry) return;

    const validation = validateRegisterEntryForm({
      invoiceNumber: values.invoice_number,
      invoiceDate: values.invoice_date,
      observations: values.observations,
      hasEvidence: values.evidence_images.length > 0,
      isReturnEntry,
      items,
    });

    if (!validation.isValid) {
      setFormError(validation.errors[0] ?? "Complete la información de la entrada.");
      return;
    }

    try {
      setFormError(null);

      const registered = await RegisterInventoryEntry.mutateAsync({
        company_id: companyId,
        module_code: moduleCode,
        inventory_entry_id: entry.inventory_entry_id,
        invoice_number: isReturnEntry ? "" : values.invoice_number.trim(),
        invoice_date: isReturnEntry ? null : toApiDate(values.invoice_date),
        observations: values.observations.trim() || null,
        evidence_images_base64: values.evidence_images.map((image) => image.base64),
        items: isReturnEntry
          ? []
          : items.map((item) => ({
              purchase_order_item_id: item.purchase_order_item_id ?? "",
            })),
      });

      onRegistered(registered);
    } catch (error) {
      onError(error);
    }
  }, [
    entry,
    isReturnEntry,
    items,
    RegisterInventoryEntry,
    companyId,
    moduleCode,
    onRegistered,
    onError,
  ]);

  const isProcessed = entry
    ? EntryStatus[entry.entry_status]?.value !== EntryStatus.PendingReview.value
    : false;

  const isSubmitDisabled =
    !detail ||
    isProcessed ||
    hasUnassignedCostCenter ||
    RegisterInventoryEntry.isPending ||
    isLoadingDetail;

  useEffect(() => {
    if (!isOpen || isSubmitDisabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "enter") {
        event.preventDefault();
        void handleSubmit(onSubmit)();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isSubmitDisabled, handleSubmit, onSubmit]);

  const entryCode = (detail?.code ?? entry?.code)?.toUpperCase();
  const supplierName = detail?.supplier_name?.trim();
  const modalTitle = entryCode
    ? `Registrar entrada de inventario · ${entryCode}`
    : "Registrar entrada de inventario";
  const modalDescription = supplierName
    ? `${supplierName} — Completa los datos de la factura y adjunta la evidencia para procesar la entrada y actualizar el costo promedio ponderado en Kardex.`
    : "Completa los datos de la factura y adjunta la evidencia para procesar la entrada y actualizar el costo promedio ponderado en Kardex.";

  const itemsCountBadge = (
    <Badges
      label={`${items.length} ${items.length === 1 ? "producto" : "productos"}`}
      color={BADGE_COLORS.neutral}
      className={COMPACT_BADGE_CLASS}
    />
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={modalTitle}
      description={modalDescription}
      size="5xl"
      panelClassName="flex h-[min(calc(100dvh-2rem),58rem)] max-h-[calc(100dvh-2rem)] flex-col overflow-hidden rounded-xl sm:!rounded-2xl !p-4 sm:!p-6 [&>div:first-of-type]:shrink-0"
      contentClassName="flex min-h-0 flex-1 flex-col overflow-hidden"
    >
      <div className="-mx-6 mb-4 shrink-0 border-t border-slate-200 dark:border-neutral-600" />

      <ScrollArea contentClassName="pb-4">
        {isLoadingDetail ? (
          <div className="py-8">
            <Loader title="Cargando información de la entrada..." />
          </div>
        ) : !detail ? (
          <Alert
            type="info"
            title="Sin información"
            message="No se encontró información de la entrada de inventario."
          />
        ) : (
          <form
            id="register-inventory-entry-form"
            noValidate
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-5"
          >

          {isProcessed && (
            <Alert
              type="success"
              title="Entrada procesada"
              message="Esta entrada ya fue procesada y no puede editarse ni reprocesarse."
            />
          )}

          {hasUnassignedCostCenter && (
            <Alert
              type="warning"
              title="Centro de costo pendiente en catálogo"
              message="Uno o más productos no tienen un centro de costo asociado en su catálogo. Verifica la configuración del producto antes de registrar la entrada."
            />
          )}

          {!isReturnEntry ? (
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <InputText
                label="Número de factura"
                placeholder="FAC-0001"
                maxLength={MAX_INVOICE_NUMBER_LENGTH}
                isRequired
                error={errors.invoice_number?.message}
                errorVariant="text"
                aria-invalid={Boolean(errors.invoice_number)}
                disabled={isProcessed || RegisterInventoryEntry.isPending}
                className={inputClassName}
                labelClassName={labelClassName}
                {...register("invoice_number", {
                  onChange: () => setFormError(null),
                  validate: validateInvoiceNumber,
                })}
              />

              <Controller
                name="invoice_date"
                control={control}
                rules={{
                  validate: validateInvoiceDate,
                }}
                render={({ field }) => (
                  <DatePicker
                    label="Fecha de factura"
                    labelAbove
                    disableFuture
                    format="DD/MM/YYYY"
                    value={field.value}
                    onChange={(value) => {
                      field.onChange(value);
                      setFormError(null);
                    }}
                    error={
                      typeof errors.invoice_date?.message === "string"
                        ? errors.invoice_date.message
                        : undefined
                    }
                    errorVariant="text"
                    disabled={isProcessed || RegisterInventoryEntry.isPending}
                    className={inputClassName}
                    slotProps={{
                      popper: {
                        disablePortal: false,
                        sx: { zIndex: 2000 },
                      },
                    }}
                  />
                )}
              />
            </section>
          ) : null}

          <Textarea
            label="Observaciones"
            placeholder="Observaciones adicionales (opcional)"
            disabled={isProcessed || RegisterInventoryEntry.isPending}
            maxLength={MAX_OBSERVATIONS_LENGTH}
            enableCharacterCount
            error={errors.observations?.message}
            className={inputClassName}
            labelClassName={labelClassName}
            {...register("observations", {
              onChange: () => setFormError(null),
              validate: validateObservations,
            })}
          />

          <Controller
            name="evidence_images"
            control={control}
            rules={{
              validate: (images) => validateEvidenceImages(images?.length ?? 0),
            }}
            render={({ field }) => (
              <ImageUploader
                label={
                  isAdjustmentEntry
                    ? "Evidencia del ajuste de inventario"
                    : isReturnEntry
                      ? "Evidencia de la devolución (Acta / producto)"
                      : "Evidencia de la factura"
                }
                description={
                  isAdjustmentEntry
                    ? "Adjunta al menos una imagen de respaldo del ajuste de inventario. Formatos permitidos: JPG, PNG, WEBP."
                    : isReturnEntry
                      ? "Adjunta al menos una imagen de la recepción de la devolución. Formatos permitidos: JPG, PNG, WEBP."
                      : "Adjunta al menos una imagen de la factura. Formatos permitidos: JPG, PNG, WEBP."
                }
                value={field.value}
                onChange={(nextImages) => {
                  field.onChange(nextImages);
                  setFormError(null);
                }}
                error={errors.evidence_images?.message ?? null}
                maxFiles={MAX_EVIDENCE_IMAGES}
                minFiles={1}
                isRequired
                maxSizeMB={5}
              />
            )}
          />

          <div className={ITEMS_TABLE_WRAPPER_CLASS}>
            <DataTable<InventoryEntryItemDetail>
              title="Productos para dar entrada"
              data={items}
              columns={REGISTER_ENTRY_ITEMS_COLUMNS}
              getRowKey={(item) => item.purchase_order_item_id ?? item.product_id}
              maxHeight="none"
              toolbarEnd={itemsCountBadge}
            />
          </div>

          {formError && (
            <Alert
              type="error"
              title="Validación de la entrada"
              message={formError}
            />
          )}
        </form>
        )}
      </ScrollArea>

      <div className="mt-3 flex shrink-0 flex-col-reverse gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between dark:border-neutral-600">
        <div>
          {!isProcessed && canAnnul && entry && onRequestAnnul && (
            <Button
              type="button"
              label="Anular entrada"
              onClick={() => onRequestAnnul(entry)}
              disabled={RegisterInventoryEntry.isPending || isLoadingDetail || !detail}
              className="h-11! w-full! rounded-md! bg-rose-500/85! px-5! text-[15px]! text-white! hover:bg-rose-500! sm:w-auto! dark:bg-rose-500/75! dark:hover:bg-rose-500!"
            />
          )}
        </div>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button
            type="button"
            label="Cancelar"
            onClick={handleClose}
            disabled={RegisterInventoryEntry.isPending}
            className={buttonCancelClass}
          />
          <Button
            type="submit"
            form="register-inventory-entry-form"
            label="Registrar entrada · Ctrl+Enter"
            isLoading={RegisterInventoryEntry.isPending}
            disabled={isSubmitDisabled}
            className={buttonActionClass}
          />
        </div>
      </div>
    </Modal>
  );
};
