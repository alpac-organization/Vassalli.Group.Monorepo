import { useMemo } from "react";
import {
  Alert,
  Badges,
  Button,
  Dropdown,
  InputText,
  Textarea,
} from "@alpac/design-system";
import { Loader } from "@app/shared/components/loaders/loader";
import { PlusIcon, Trash2Icon } from "lucide-react";
import { useForm, useFieldArray, useWatch, Controller } from "react-hook-form";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useInventoryStocks } from "@app/modules/warehouse/ui/hooks/warehouse-managua/useInventoryStocks";
import { useWarehouse } from "@app/modules/warehouse/ui/hooks/useWarehouse";
import { useEquipment } from "@app/modules/warehouse/ui/hooks/warehouse-managua/useEquipment";
import { useCustomer } from "@app/modules/customer/ui/hooks/useCustomer";
import type { InventoryStockDto } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/inventory-stocks/get-inventory-stocks-response";
import type { EquipmentDto } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/get-equipment.response";
import type { CustomerDto } from "@app/modules/customer/domain/ApiContract/Responses/customer-responses/get-customer.response";
import type { ReasonUse } from "@app/core/enums/reason-use.enum";
import { ReasonUse as ReasonUseValues } from "@app/core/enums/reason-use.enum";
import { validateMaxDecimalPlaces } from "@app/shared/utils/number.utils";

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
    items: { product_stock_id: string; amount: number }[];
    justification: string;
    warehouse_id?: string;
    reason_use?: ReasonUse;
    equipment_id?: string;
    customer_id?: string;
    duca_or_transport_order?: string;
  }) => void | Promise<void | boolean>;
}

interface SupplyRequestFormValues {
  justification: string;
  warehouse_id: string;
  reason_use: string;
  equipment_id: string;
  customer_id: string;
  duca_or_transport_order: string;
  items: { product_stock_id: string; amount: string }[];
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

  const stockPayload =
    companyId && moduleCode
      ? {
          company_id: companyId,
          module_code: moduleCode,
          page_size: 100,
          page_number: 1,
          is_fuel: false,
          cost_center_id: costCenterId || undefined,
        }
      : null;

  const { GetInventoryStocks } = useInventoryStocks(stockPayload);

  const stocks: InventoryStockDto[] = useMemo(
    () => GetInventoryStocks.data?.data ?? [],
    [GetInventoryStocks.data],
  );

  const productOptions = useMemo(
    () =>
      stocks.map((stock) => {
        const name = stock.product_information?.product_name?.trim() || "Insumo";
        const unit = stock.unit_measure_information?.name?.trim();
        const available = stock.available_quantity ?? 0;

        return {
          value: stock.product_stock_id,
          label: `${name} · Disp: ${available}${unit ? ` ${unit}` : ""}`,
        };
      }),
    [stocks],
  );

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

  const equipmentPayload =
    companyId && moduleCode
      ? {
          company_id: companyId,
          module_code: moduleCode,
          page_size: 100,
          page_number: 1,
          branch_id: branchId,
        }
      : null;

  const { GetEquipments } = useEquipment(equipmentPayload);

  const equipmentOptions = useMemo(
    () =>
      (GetEquipments.data?.data ?? []).map((equipment: EquipmentDto) => ({
        value: equipment.equipment_id,
        label: `${equipment.equipment_code ?? ""} ${equipment.equipment_brand ?? ""} ${equipment.equipment_model ?? ""}`.trim() || "Activo Fijo",
      })),
    [GetEquipments.data],
  );

  const { GetCustomers } = useCustomer();
  const customersQuery = GetCustomers(
    { company_id: companyId ?? "", module_code: moduleCode ?? "" },
    { enabled: Boolean(showCustomer && companyId && moduleCode) },
  );

  const customerOptions = useMemo(() => {
    const records = (customersQuery.data?.data ?? []).flat() as CustomerDto[];
    if (!Array.isArray(records)) return [];
    return records.map((customer) => ({
      value: customer.customer_id,
      label:
        customer.legal_name?.trim() ||
        
        "Cliente",
    }));
  }, [customersQuery.data]);

  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SupplyRequestFormValues>({
    mode: "onSubmit",
    defaultValues: {
      justification: "",
      warehouse_id: "",
      reason_use: "Operation",
      equipment_id: "",
      customer_id: "",
      duca_or_transport_order: "",
      items: [{ product_stock_id: "", amount: "" }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  const watchedItems = useWatch({ control, name: "items" });

  const stockById = useMemo(() => {
    const map = new Map<string, InventoryStockDto>();
    stocks.forEach((stock) => map.set(stock.product_stock_id, stock));
    return map;
  }, [stocks]);

  const selectedStockIds = useMemo(
    () =>
      new Set(
        (watchedItems ?? [])
          .map((item) => item.product_stock_id)
          .filter(Boolean),
      ),
    [watchedItems],
  );

  const stockWarnings = useMemo(
    () =>
      (watchedItems ?? [])
        .map((item, index) => {
          const stock = item.product_stock_id
            ? stockById.get(item.product_stock_id)
            : undefined;
          const amount = Number(item.amount);

          if (!stock || !Number.isFinite(amount) || amount <= 0) return null;
          if (amount <= stock.available_quantity) return null;

          return {
            name:
              stock.product_information?.product_name?.trim() ||
              `Insumo #${index + 1}`,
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
    [watchedItems, stockById],
  );

  const isStockLoading = GetInventoryStocks.isLoading;
  const isWarehouseLoading = GetWarehouses.isLoading;

  const onFormSubmit = async (values: SupplyRequestFormValues) => {
    const validItems = values.items
      .map((item) => ({
        product_stock_id: item.product_stock_id.trim(),
        amount: Number(item.amount),
      }))
      .filter(
        (item) =>
          item.product_stock_id.length > 0 &&
          Number.isFinite(item.amount) &&
          item.amount > 0,
      );

    if (!validItems.length) return;
    if (!values.justification.trim()) return;
    if (showWarehouse && !values.warehouse_id.trim()) return;

    await onSubmit({
      items: validItems,
      justification: values.justification.trim(),
      warehouse_id: showWarehouse ? values.warehouse_id.trim() : undefined,
      reason_use: showReasonUse
        ? (values.reason_use as ReasonUse)
        : undefined,
      equipment_id: showEquipment ? values.equipment_id.trim() || undefined : undefined,
      customer_id: showCustomer ? values.customer_id.trim() || undefined : undefined,
      duca_or_transport_order: showDuca
        ? values.duca_or_transport_order.trim() || undefined
        : undefined,
    });
  };

  return (
    <div className="flex w-full min-w-0 flex-col gap-4">
      {isSubmitting && <Loader title="Registrando solicitud de insumos..." />}

      {showEquipment ? (
        <Controller
          control={control}
          name="equipment_id"
          render={({ field: controllerField }) => (
            <Dropdown
              label="Activo fijo"
              placeholder="Seleccione un activo fijo"
              options={equipmentOptions}
              value={controllerField.value}
              onChange={controllerField.onChange}
              appearance="dark"
              labelClassName={fieldLabelClassName}
              className={dropdownFieldClassName}
              disabled={isSubmitting || GetEquipments.isLoading}
            />
          )}
        />
      ) : null}

      {(showWarehouse || showReasonUse) ? (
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

      {(showCustomer || showDuca) ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {showCustomer ? (
            <Controller
              control={control}
              name="customer_id"
              render={({ field: controllerField }) => (
                <Dropdown
                  label="Cliente"
                  placeholder="Seleccione un cliente"
                  options={customerOptions}
                  value={controllerField.value}
                  onChange={controllerField.onChange}
                  appearance="dark"
                  labelClassName={fieldLabelClassName}
                  className={dropdownFieldClassName}
                  disabled={isSubmitting || customersQuery.isPending}
                />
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

      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-200">
            Insumos
          </label>
          <Button
            type="button"
            label="Agregar otro insumo"
            size="medium"
            icon={<PlusIcon size={16} />}
            isHiddenLabelOnMobile
            onClick={() => append({ product_stock_id: "", amount: "" })}
            disabled={isSubmitting || isStockLoading}
            className="shrink-0 rounded-md! px-4! py-2! text-[14px]!"
          />
        </div>

        {isStockLoading ? (
          <Loader title="Cargando insumos disponibles..." />
        ) : (
          <div className="flex flex-col gap-3">
            {fields.map((field, index) => {
              const currentStockId =
                watchedItems?.[index]?.product_stock_id ?? "";
              const selectedStock = currentStockId
                ? stockById.get(currentStockId)
                : undefined;
              const requestedAmount = Number(watchedItems?.[index]?.amount);
              const exceedsAvailable = Boolean(
                selectedStock &&
                  Number.isFinite(requestedAmount) &&
                  requestedAmount > selectedStock.available_quantity,
              );
              const rowOptions = productOptions.filter(
                (option) =>
                  option.value === currentStockId ||
                  !selectedStockIds.has(option.value),
              );

              return (
                <div
                  key={field.id}
                  className="flex flex-col gap-2 rounded-md border border-slate-200 p-3 dark:border-neutral-600"
                >
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,3.5fr)_minmax(0,1fr)_auto]">
                    <Controller
                      control={control}
                      name={`items.${index}.product_stock_id`}
                      rules={{ required: "Seleccione un insumo" }}
                      render={({ field: controllerField }) => (
                        <Dropdown
                          label={`Item #${index + 1}`}
                          placeholder="Seleccione un insumo"
                          options={rowOptions}
                          value={controllerField.value}
                          onChange={controllerField.onChange}
                          error={
                            errors.items?.[index]?.product_stock_id?.message
                          }
                          appearance="dark"
                          labelClassName={fieldLabelClassName}
                          className={dropdownFieldClassName}
                          disabled={isSubmitting}
                        />
                      )}
                    />
                    <InputText
                      label="Cantidad"
                      type="number"
                      step="any"
                      inputMode="decimal"
                      min={0}
                      placeholder="0.000"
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
                    <div className="flex items-end">
                      <Button
                        type="button"
                        size="small"
                        icon={<Trash2Icon size={16} />}
                        onClick={() => remove(index)}
                        disabled={isSubmitting || fields.length === 1}
                        className="h-12! w-12! shrink-0 rounded-md! bg-red-500! text-white! hover:bg-red-700! dark:bg-red-900!"
                      />
                    </div>
                  </div>

                  {selectedStock && (
                    <div className="flex flex-wrap items-center gap-2">
                      <Badges
                        color="info"
                        className={
                          exceedsAvailable
                            ? "bg-red-100 text-red-700 border border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800"
                            : "bg-slate-100 text-slate-700 border border-slate-200 dark:bg-neutral-800 dark:text-slate-300 dark:border-neutral-600"
                        }
                        label={`Disponible: ${selectedStock.available_quantity}${
                          selectedStock.unit_measure_information?.name
                            ? ` ${selectedStock.unit_measure_information.name}`
                            : ""
                        }`}
                      />
                      {exceedsAvailable && (
                        <span className="text-xs font-medium text-red-500 dark:text-red-400">
                          La cantidad supera la existencia disponible.
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="flex w-full min-w-0 justify-end pt-2">
          <Button
            type="submit"
            size="giant"
            label={isSubmitting ? "Registrando..." : "Registrar insumos"}
            onClick={() => void handleSubmit(onFormSubmit)()}
            disabled={isSubmitting || isStockLoading}
            className="w-full! min-w-0! max-w-full! text-[15px]! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!"
          />
        </div>
      </div>
    </div>
  );
}