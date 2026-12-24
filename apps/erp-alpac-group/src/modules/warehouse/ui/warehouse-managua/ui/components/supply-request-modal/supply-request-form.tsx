import { useMemo, useState } from "react";
import {
  Alert,
  Button,
  Dropdown,
  InputText,
  Textarea,
} from "@alpac/design-system";
import { Loader } from "@app/shared/components/loaders/loader";
import {
  SelectCustomerModal,
  SelectEquipmentModal,
  SelectInventoryStockModal,
  type SelectableCustomer,
} from "@app/shared/components/modals";
import { SelectedStockInfoCard } from "@app/modules/warehouse/ui/warehouse-managua/ui/components/selected-stock-info-card/selected-stock-info-card";
import { SelectedEquipmentInfoCard } from "@app/modules/warehouse/ui/warehouse-managua/ui/components/selected-equipment-info-card/selected-equipment-info-card";
import { PackageSearch, Search, Trash2Icon, X } from "lucide-react";
import { useForm, useFieldArray, useWatch, Controller } from "react-hook-form";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useWarehouse } from "@app/modules/warehouse/ui/hooks/useWarehouse";
import type { InventoryStockDto } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/inventory-stocks/get-inventory-stocks-response";
import type { EquipmentDto } from "@app/shared/services/equipment";
import type { ReasonUse } from "@app/core/enums/reason-use.enum";
import { ReasonUse as ReasonUseValues } from "@app/core/enums/reason-use.enum";
import { validateMaxDecimalPlaces } from "@app/shared/utils/number.utils";

function normalizeCategoryText(stock?: InventoryStockDto): string {
  if (!stock) return "";
  const categoryName = stock.product_information?.category_information?.name ?? "";
  const categoryCode = stock.product_information?.category_information?.code ?? "";
  return `${categoryName} ${categoryCode}`
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function isFuelCategoryStock(stock?: InventoryStockDto): boolean {
  const normalized = normalizeCategoryText(stock);
  return (
    normalized.includes("combustible") ||
    normalized.includes("fuel") ||
    normalized.includes("diesel") ||
    normalized.includes("gasolina")
  );
}

function isLubricantCategoryStock(stock?: InventoryStockDto): boolean {
  const normalized = normalizeCategoryText(stock);
  return normalized.includes("lubricante");
}

function isSparePartCategoryStock(stock?: InventoryStockDto): boolean {
  const normalized = normalizeCategoryText(stock);
  return (
    normalized.includes("repuesto") ||
    normalized.includes("spare") ||
    normalized.includes("refaccion")
  );
}

function isEquipmentEligibleStock(stock?: InventoryStockDto): boolean {
  return (
    isFuelCategoryStock(stock) ||
    isLubricantCategoryStock(stock) ||
    isSparePartCategoryStock(stock)
  );
}

const fieldLabelClassName = "text-black! dark:text-white!";
const inputFieldClassName =
  "w-full! rounded-md! text-[15px]! text-slate-900! dark:text-white! dark:bg-[#272b34]! border-slate-300! dark:border-slate-600! hover:border-slate-400! dark:hover:border-neutral-600! dark:placeholder:text-slate-500!";
const dropdownFieldClassName =
  "w-full! rounded-md! border-slate-600! hover:border-slate-500! bg-[#272b34]! text-white!";

export interface SupplyRequestFormProps {
  isSubmitting?: boolean;
  showWarehouse?: boolean;
  showReasonUse?: boolean;
  showEquipment?: boolean;
  showCustomer?: boolean;
  showDuca?: boolean;
  onSubmit: (payload: {
    items: {
      product_stock_id: string;
      amount: number;
      equipment_id?: string;
      mileage_km?: number;
      engine_hours?: number;
    }[];
    justification: string;
    warehouse_id?: string;
    reason_use?: ReasonUse;
    equipment_id?: string;
    customer_id?: string;
    duca_or_transport_order?: string;
  }) => void | Promise<void | boolean>;
}

interface SupplyRequestFormItemValue {
  product_stock_id: string;
  amount: string;
  equipment_id: string;
  mileage_km: string;
  engine_hours: string;
}

interface SupplyRequestFormValues {
  justification: string;
  warehouse_id: string;
  reason_use: string;
  customer_id: string;
  duca_or_transport_order: string;
  items: SupplyRequestFormItemValue[];
}

export function SupplyRequestForm({
  isSubmitting = false,
  showWarehouse = false,
  showReasonUse = false,
  showEquipment = false,
  showCustomer = false,
  showDuca = false,
  onSubmit,
}: SupplyRequestFormProps) {
  const { companyId, moduleCode, costCenterId, branchId } = useUserStore();

  const { GetWarehouses } = useWarehouse({
    getWarehousesPayload: {
      company_id: companyId ?? "",
      module_code: moduleCode ?? "",
    },
  });

  const warehouseOptions = useMemo(
    () =>
      (GetWarehouses.data?.data ?? []).map((warehouse) => ({
        value: warehouse.warehouse_id,
        label: warehouse.code ?? "-",
      })),
    [GetWarehouses.data],
  );

  const [isStockModalOpen, setIsStockModalOpen] = useState(false);
  const [selectedStockMap, setSelectedStockMap] = useState<
    Record<string, InventoryStockDto>
  >({});
  const [itemsError, setItemsError] = useState("");

  // Modal de equipo por ítem: guarda qué índice de ítem abrió la modal
  const [activeEquipmentItemIndex, setActiveEquipmentItemIndex] = useState<
    number | null
  >(null);
  const [selectedEquipmentMap, setSelectedEquipmentMap] = useState<
    Record<string, EquipmentDto>
  >({});

  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] =
    useState<SelectableCustomer | null>(null);

  const selectedCustomerLabel = selectedCustomer
    ? [selectedCustomer.legal_name, selectedCustomer.cif_code]
        .filter(Boolean)
        .join(" · ")
    : "";

  const {
    control,
    register,
    handleSubmit,
    setValue,
    clearErrors,
    formState: { errors },
  } = useForm<SupplyRequestFormValues>({
    mode: "onSubmit",
    defaultValues: {
      justification: "",
      warehouse_id: "",
      reason_use: "Operation",
      customer_id: "",
      duca_or_transport_order: "",
      items: [],
    },
  });

  const { fields, remove, replace } = useFieldArray({
    control,
    name: "items",
  });

  const watchedItems = useWatch({ control, name: "items" });
  const watchedReasonUse = useWatch({ control, name: "reason_use" });

  const selectedStockIds = useMemo(
    () =>
      (watchedItems ?? [])
        .map((item) => item.product_stock_id)
        .filter(Boolean),
    [watchedItems],
  );

  const handleSelectStocks = (chosenStocks: InventoryStockDto[]) => {
    setItemsError("");

    const existingByStock = new Map<
      string,
      {
        amount: string;
        equipment_id: string;
        mileage_km: string;
        engine_hours: string;
      }
    >();
    (watchedItems ?? []).forEach((item) => {
      if (item.product_stock_id) {
        existingByStock.set(item.product_stock_id, {
          amount: String(item.amount ?? ""),
          equipment_id: item.equipment_id ?? "",
          mileage_km: String(item.mileage_km ?? ""),
          engine_hours: String(item.engine_hours ?? ""),
        });
      }
    });

    const nextMap: Record<string, InventoryStockDto> = {};
    const nextItems: SupplyRequestFormItemValue[] = chosenStocks.map((stock) => {
      nextMap[stock.product_stock_id] = stock;
      const existing = existingByStock.get(stock.product_stock_id);
      const isFuel = isFuelCategoryStock(stock);
      return {
        product_stock_id: stock.product_stock_id,
        amount: existing?.amount ?? "",
        equipment_id: isEquipmentEligibleStock(stock)
          ? existing?.equipment_id ?? ""
          : "",
        mileage_km: isFuel ? existing?.mileage_km ?? "" : "",
        engine_hours: isFuel ? existing?.engine_hours ?? "" : "",
      };
    });

    setSelectedStockMap((prev) => ({ ...prev, ...nextMap }));
    replace(nextItems);
  };

  const stockWarnings = useMemo(
    () =>
      (watchedItems ?? [])
        .map((item) => {
          const stock = item.product_stock_id
            ? selectedStockMap[item.product_stock_id]
            : undefined;
          const amount = Number(item.amount);

          if (!stock || !Number.isFinite(amount) || amount <= 0) return null;
          if (amount <= stock.available_quantity) return null;

          return {
            name:
              stock.product_information?.product_name?.trim() || "Insumo",
            requested: amount,
            available: stock.available_quantity,
          };
        })
        .filter(
          (
            warning,
          ): warning is {
            name: string;
            requested: number;
            available: number;
          } => Boolean(warning),
        ),
    [watchedItems, selectedStockMap],
  );

  const isWarehouseLoading = GetWarehouses.isLoading;

  const activeEquipmentItem =
    activeEquipmentItemIndex !== null
      ? watchedItems?.[activeEquipmentItemIndex]
      : undefined;
  const activeEquipmentStock = activeEquipmentItem?.product_stock_id
    ? selectedStockMap[activeEquipmentItem.product_stock_id]
    : undefined;
  const activeModalOnlyCombustible = isFuelCategoryStock(activeEquipmentStock);

  const onFormSubmit = async (values: SupplyRequestFormValues) => {
    const validItems = values.items
      .map((item) => {
        const stock = selectedStockMap[item.product_stock_id];
        const eligible = showEquipment && isEquipmentEligibleStock(stock);
        const isFuel = isFuelCategoryStock(stock);
        const equipment = item.equipment_id
          ? selectedEquipmentMap[item.equipment_id]
          : undefined;
        const parsedMileage =
          isFuel && equipment?.tracks_odometer && item.mileage_km !== ""
            ? Number(item.mileage_km)
            : undefined;
        const parsedEngineHours =
          isFuel && equipment?.tracks_hourmeter && item.engine_hours !== ""
            ? Number(item.engine_hours)
            : undefined;
        return {
          product_stock_id: item.product_stock_id.trim(),
          amount: Number(item.amount),
          equipment_id:
            eligible && item.equipment_id?.trim()
              ? item.equipment_id.trim()
              : undefined,
          mileage_km:
            parsedMileage !== undefined && Number.isFinite(parsedMileage)
              ? parsedMileage
              : undefined,
          engine_hours:
            parsedEngineHours !== undefined && Number.isFinite(parsedEngineHours)
              ? parsedEngineHours
              : undefined,
        };
      })
      .filter(
        (item) =>
          item.product_stock_id.length > 0 &&
          Number.isFinite(item.amount) &&
          item.amount > 0,
      );

    if (!validItems.length) {
      setItemsError(
        "Debes seleccionar al menos un insumo y especificar su cantidad.",
      );
      return;
    }

    if (!values.justification.trim()) return;
    if (showWarehouse && !values.warehouse_id.trim()) return;

    await onSubmit({
      items: validItems,
      justification: values.justification.trim(),
      warehouse_id: showWarehouse ? values.warehouse_id.trim() : undefined,
      reason_use: showReasonUse
        ? (values.reason_use as ReasonUse)
        : undefined,
      customer_id: showCustomer
        ? values.customer_id.trim() || undefined
        : undefined,
      duca_or_transport_order: showDuca
        ? values.duca_or_transport_order.trim() || undefined
        : undefined,
    });
  };

  return (
    <div className="flex w-full min-w-0 flex-col gap-4">
      {isSubmitting && <Loader title="Registrando solicitud de insumos..." />}

      {showWarehouse || showReasonUse ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {showWarehouse ? (
            <Controller
              control={control}
              name="warehouse_id"
              rules={{ required: "Seleccione un almacén" }}
              render={({ field: controllerField }) => (
                <Dropdown
                  label="Almacén"
                  placeholder="Seleccione un almacén"
                  options={warehouseOptions}
                  value={controllerField.value}
                  onChange={controllerField.onChange}
                  error={errors.warehouse_id?.message}
                  appearance="dark"
                  labelClassName={fieldLabelClassName}
                  className={dropdownFieldClassName}
                  disabled={isSubmitting || isWarehouseLoading}
                />
              )}
            />
          ) : null}
          {showReasonUse ? (
            <Controller
              control={control}
              name="reason_use"
              render={({ field: controllerField }) => (
                <Dropdown
                  label="Motivo de uso"
                  placeholder="Seleccione un motivo"
                  options={Object.values(ReasonUseValues).map((r) => ({
                    value: r.label === "Venta" ? "Sale" : "Operation",
                    label: r.label,
                  }))}
                  value={controllerField.value}
                  onChange={controllerField.onChange}
                  appearance="dark"
                  labelClassName={fieldLabelClassName}
                  className={dropdownFieldClassName}
                  disabled={isSubmitting}
                />
              )}
            />
          ) : null}
        </div>
      ) : null}

      {showCustomer || showDuca ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {showCustomer ? (
            <Controller
              control={control}
              name="customer_id"
              render={({ field: controllerField }) => (
                <div className="flex flex-col gap-1">
                  <div className="flex w-full items-end gap-2">
                    <div className="min-w-0 flex-1">
                      <InputText
                        label="Cliente"
                        placeholder="Selecciona un cliente..."
                        value={selectedCustomerLabel}
                        readOnly
                        onClick={() =>
                          !isSubmitting && setIsCustomerModalOpen(true)
                        }
                        labelClassName={fieldLabelClassName}
                        className={`${inputFieldClassName} cursor-pointer!`}
                        disabled={isSubmitting}
                      />
                    </div>

                    <Button
                      type="button"
                      size="medium"
                      disabled={isSubmitting}
                      icon={<Search size={16} />}
                      label=""
                      onClick={() => setIsCustomerModalOpen(true)}
                      className="h-12! w-12! shrink-0 rounded-md! bg-alpac-primary-500! text-white! dark:bg-alpac-primary-700!"
                    />

                    {controllerField.value ? (
                      <Button
                        type="button"
                        size="medium"
                        disabled={isSubmitting}
                        icon={<X size={16} />}
                        label=""
                        onClick={() => {
                          setSelectedCustomer(null);
                          controllerField.onChange("");
                        }}
                        className="h-12! w-12! shrink-0 rounded-md! bg-slate-500! text-white! hover:bg-rose-600! dark:bg-slate-700!"
                      />
                    ) : null}
                  </div>

                  <SelectCustomerModal
                    isOpen={isCustomerModalOpen}
                    onClose={() => setIsCustomerModalOpen(false)}
                    selectionType="single"
                    selectedIds={
                      controllerField.value ? [controllerField.value] : []
                    }
                    title="Seleccionar cliente"
                    description="Busca y selecciona el cliente para la solicitud de insumos."
                    tableTitle="Clientes registrados"
                    onSelect={(items) => {
                      const chosen = items[0] ?? null;
                      setSelectedCustomer(chosen);
                      controllerField.onChange(chosen?.customer_id ?? "");
                    }}
                  />
                </div>
              )}
            />
          ) : null}
          {showDuca ? (
            <InputText
              label="DUCA / Orden de transporte"
              placeholder="Ingrese la DUCA u orden de transporte"
              className={inputFieldClassName}
              labelClassName={fieldLabelClassName}
              {...register("duca_or_transport_order")}
              disabled={isSubmitting}
            />
          ) : null}
        </div>
      ) : null}

      <Textarea
        label="Justificación"
        isRequired
        className={inputFieldClassName}
        labelClassName={fieldLabelClassName}
        {...register("justification", {
          required: "La justificación es obligatoria",
        })}
        error={errors.justification?.message}
        placeholder="Describe el motivo de la solicitud de insumos"
      />

      {stockWarnings.length > 0 && (
        <Alert
          type="warning"
          title="Cantidad mayor a la existencia"
          message={`${stockWarnings
            .map(
              (warning) =>
                `${warning.name}: solicitas ${warning.requested}, disponible ${warning.available}`,
            )
            .join(" · ")}.`}
        />
      )}

      {/* Selección múltiple de insumos vía modal */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-col">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Insumos {fields.length > 0 ? `(${fields.length})` : ""}
            </label>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Selecciona uno o varios insumos para validar su existencia en tiempo real.
            </span>
          </div>

          <Button
            type="button"
            label={
              fields.length > 0 ? "Modificar insumos" : "Seleccionar insumos"
            }
            size="medium"
            icon={<PackageSearch size={16} />}
            onClick={() => setIsStockModalOpen(true)}
            disabled={isSubmitting}
            className="shrink-0 rounded-md! px-4! py-2! text-[14px]! bg-alpac-primary-500! text-white! dark:bg-alpac-primary-700!"
          />
        </div>

        {itemsError ? (
          <span className="text-xs font-medium text-rose-500">
            {itemsError}
          </span>
        ) : null}

        {fields.length === 0 ? (
          <button
            type="button"
            onClick={() => !isSubmitting && setIsStockModalOpen(true)}
            disabled={isSubmitting}
            className="flex flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-slate-50/50 px-4 py-6 text-center transition hover:border-alpac-primary-500 hover:bg-slate-100/60 dark:border-slate-600 dark:bg-slate-800/30 dark:hover:border-alpac-primary-500 dark:hover:bg-slate-800/60"
          >
            <PackageSearch
              size={22}
              className="text-slate-400 dark:text-slate-500"
            />
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
              No has seleccionado insumos
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Haz clic aquí para consultar existencias y seleccionar los insumos a solicitar.
            </span>
          </button>
        ) : (
          <div className="divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-700/70 dark:border-slate-700/70">
            {fields.map((field, index) => {
              const currentItem = watchedItems?.[index];
              const currentStockId = currentItem?.product_stock_id ?? "";
              const selectedStock = currentStockId
                ? selectedStockMap[currentStockId]
                : undefined;
              const requestedAmount = Number(currentItem?.amount);
              const unitSuffix =
                selectedStock?.product_information?.unit_measure_information?.name?.trim() ||
                selectedStock?.product_information?.unit_measure_information?.symbol?.trim() ||
                undefined;

              const isFuelItem = isFuelCategoryStock(selectedStock);
              const isSparePartItem = isSparePartCategoryStock(selectedStock);
              const itemCanHaveEquipment =
                showEquipment && isEquipmentEligibleStock(selectedStock);
              const itemRequiresEquipment =
                itemCanHaveEquipment &&
                (isFuelItem ||
                  (watchedReasonUse === "Operation" && isSparePartItem));

              const currentEquipmentId = currentItem?.equipment_id ?? "";
              const currentEquipment = currentEquipmentId
                ? selectedEquipmentMap[currentEquipmentId]
                : undefined;
              const currentEquipmentLabel = currentEquipment
                ? [
                    currentEquipment.equipment_code,
                    [
                      currentEquipment.equipment_brand,
                      currentEquipment.equipment_model,
                    ]
                      .filter(Boolean)
                      .join(" "),
                  ]
                    .filter(Boolean)
                    .join(" · ")
                : "";

              return (
                <div
                  key={field.id}
                  className="flex flex-col gap-3 py-3.5 first:pt-3 last:pb-3"
                >
                  {selectedStock ? (
                    <SelectedStockInfoCard
                      stock={selectedStock}
                      requestedQuantity={requestedAmount}
                      variant="inline"
                    />
                  ) : null}

                  <div
                    className={`grid grid-cols-1 items-end gap-2 ${
                      itemCanHaveEquipment
                        ? "sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto]"
                        : "sm:grid-cols-[minmax(0,1fr)_auto]"
                    }`}
                  >
                    <InputText
                      label="Cantidad a solicitar"
                      type="number"
                      step="any"
                      inputMode="decimal"
                      min={0}
                      placeholder="0.000"
                      suffix={unitSuffix}
                      suffixClassName="text-slate-400 text-xs"
                      className={inputFieldClassName}
                      labelClassName={fieldLabelClassName}
                      {...register(`items.${index}.amount`, {
                        required: "La cantidad es obligatoria",
                        min: {
                          value: 0.001,
                          message: "La cantidad debe ser mayor o igual a 0.001",
                        },
                        validate: (value) =>
                          validateMaxDecimalPlaces(
                            value,
                            3,
                            "La cantidad admite máximo 3 decimales",
                          ),
                        valueAsNumber: true,
                      })}
                      error={errors.items?.[index]?.amount?.message}
                      disabled={isSubmitting}
                    />

                    {itemCanHaveEquipment ? (
                      <Controller
                        control={control}
                        name={`items.${index}.equipment_id`}
                        rules={{
                          validate: (value) =>
                            !itemRequiresEquipment ||
                            Boolean(value?.trim()) ||
                            (isFuelItem
                              ? "Seleccione el equipo operativo para este combustible"
                              : "Seleccione el equipo operativo para este repuesto"),
                        }}
                        render={({ field: equipmentField }) => (
                          <div className="flex flex-col gap-1">
                            <div className="flex w-full items-end gap-1.5">
                              <div className="min-w-0 flex-1">
                                <InputText
                                  label={
                                    itemRequiresEquipment
                                      ? "Equipo operativo"
                                      : "Equipo (opcional)"
                                  }
                                  placeholder="Selecciona equipo..."
                                  value={currentEquipmentLabel}
                                  readOnly
                                  onClick={() =>
                                    !isSubmitting &&
                                    setActiveEquipmentItemIndex(index)
                                  }
                                  labelClassName={fieldLabelClassName}
                                  className={`${inputFieldClassName} cursor-pointer!`}
                                  disabled={isSubmitting}
                                />
                              </div>

                              <Button
                                type="button"
                                size="medium"
                                disabled={isSubmitting}
                                icon={<Search size={16} />}
                                label=""
                                onClick={() => setActiveEquipmentItemIndex(index)}
                                className="h-12! w-12! shrink-0 rounded-md! bg-alpac-primary-500! text-white! dark:bg-alpac-primary-700!"
                              />

                              {equipmentField.value ? (
                                <Button
                                  type="button"
                                  size="medium"
                                  disabled={isSubmitting}
                                  icon={<X size={16} />}
                                  label=""
                                  onClick={() => {
                                    equipmentField.onChange("");
                                    setValue(`items.${index}.mileage_km`, "");
                                    setValue(`items.${index}.engine_hours`, "");
                                  }}
                                  className="h-12! w-12! shrink-0 rounded-md! bg-slate-500! text-white! hover:bg-rose-600! dark:bg-slate-700!"
                                />
                              ) : null}
                            </div>

                            {errors.items?.[index]?.equipment_id?.message ? (
                              <span className="text-xs text-rose-500">
                                {errors.items[index]?.equipment_id?.message}
                              </span>
                            ) : null}
                          </div>
                        )}
                      />
                    ) : null}

                    <Button
                      type="button"
                      size="small"
                      icon={<Trash2Icon size={16} />}
                      onClick={() => remove(index)}
                      disabled={isSubmitting}
                      className="h-12! w-12! shrink-0 rounded-md! bg-red-500! text-white! hover:bg-red-700! dark:bg-red-900!"
                    />
                  </div>

                  {itemCanHaveEquipment && currentEquipment ? (
                    <>
                      <SelectedEquipmentInfoCard
                        equipment={currentEquipment}
                        requestedLiters={isFuelItem ? requestedAmount : undefined}
                      />

                      {isFuelItem &&
                      (currentEquipment.tracks_odometer ||
                        currentEquipment.tracks_hourmeter) ? (
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          {currentEquipment.tracks_odometer ? (
                            <InputText
                              label="Kilometraje"
                              isRequired
                              type="number"
                              step="any"
                              inputMode="decimal"
                              min={0}
                              placeholder="Ej: 45210.50"
                              suffix="km"
                              suffixClassName="text-slate-400 text-xs"
                              className={inputFieldClassName}
                              labelClassName={fieldLabelClassName}
                              {...register(`items.${index}.mileage_km`, {
                                required:
                                  "El kilometraje es obligatorio para este equipo",
                                min: {
                                  value: 0,
                                  message:
                                    "El kilometraje debe ser mayor o igual a 0",
                                },
                                validate: (value) =>
                                  validateMaxDecimalPlaces(
                                    value,
                                    2,
                                    "El kilometraje admite máximo 2 decimales",
                                  ),
                              })}
                              error={errors.items?.[index]?.mileage_km?.message}
                              disabled={isSubmitting}
                            />
                          ) : null}

                          {currentEquipment.tracks_hourmeter ? (
                            <InputText
                              label="Horas motor (horómetro)"
                              isRequired
                              type="number"
                              step="any"
                              inputMode="decimal"
                              min={0}
                              placeholder="Ej: 1234.50"
                              suffix="hrs"
                              suffixClassName="text-slate-400 text-xs"
                              className={inputFieldClassName}
                              labelClassName={fieldLabelClassName}
                              {...register(`items.${index}.engine_hours`, {
                                required:
                                  "El horómetro es obligatorio para este equipo",
                                min: {
                                  value: 0,
                                  message:
                                    "El horómetro debe ser mayor o igual a 0",
                                },
                                validate: (value) =>
                                  validateMaxDecimalPlaces(
                                    value,
                                    2,
                                    "El horómetro admite máximo 2 decimales",
                                  ),
                              })}
                              error={
                                errors.items?.[index]?.engine_hours?.message
                              }
                              disabled={isSubmitting}
                            />
                          ) : null}
                        </div>
                      ) : null}
                    </>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}

        <SelectInventoryStockModal
          isOpen={isStockModalOpen}
          onClose={() => setIsStockModalOpen(false)}
          selectionType="multiple"
          isFuel={false}
          costCenterId={costCenterId || undefined}
          selectedIds={selectedStockIds}
          allowEmptyConfirm
          title="Seleccionar insumos"
          description="Consulta las existencias actuales y elige uno o varios insumos para tu solicitud."
          tableTitle="Insumos en inventario"
          onSelect={handleSelectStocks}
        />

        <SelectEquipmentModal
          isOpen={activeEquipmentItemIndex !== null}
          onClose={() => setActiveEquipmentItemIndex(null)}
          selectionType="single"
          onlyCombustible={activeModalOnlyCombustible}
          allowEmptyConfirm={false}
          selectedIds={
            activeEquipmentItem?.equipment_id
              ? [activeEquipmentItem.equipment_id]
              : []
          }
          branchId={branchId || undefined}
          title="Seleccionar equipo"
          description={
            activeModalOnlyCombustible
              ? "Busca y selecciona el equipo operativo para este combustible."
              : isSparePartCategoryStock(activeEquipmentStock)
                ? "Busca y selecciona el equipo operativo para este repuesto."
                : "Busca y selecciona el equipo para este lubricante (opcional)."
          }
          tableTitle="Equipos disponibles"
          onSelect={(items) => {
            if (activeEquipmentItemIndex === null) return;
            const chosen = items[0] ?? null;
            if (chosen) {
              setSelectedEquipmentMap((prev) => ({
                ...prev,
                [chosen.equipment_id]: chosen,
              }));
              setValue(
                `items.${activeEquipmentItemIndex}.equipment_id`,
                chosen.equipment_id,
                { shouldDirty: true },
              );
              if (!chosen.tracks_odometer) {
                setValue(`items.${activeEquipmentItemIndex}.mileage_km`, "");
              }
              if (!chosen.tracks_hourmeter) {
                setValue(`items.${activeEquipmentItemIndex}.engine_hours`, "");
              }
              clearErrors([
                `items.${activeEquipmentItemIndex}.equipment_id`,
                `items.${activeEquipmentItemIndex}.mileage_km`,
                `items.${activeEquipmentItemIndex}.engine_hours`,
              ]);
            }
          }}
        />

        <div className="flex w-full min-w-0 justify-end pt-2">
          <Button
            type="submit"
            size="giant"
            label={isSubmitting ? "Registrando..." : "Registrar insumos"}
            onClick={() => void handleSubmit(onFormSubmit)()}
            disabled={isSubmitting}
            className="w-full! min-w-0! max-w-full! text-[15px]! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!"
          />
        </div>
      </div>
    </div>
  );
}
