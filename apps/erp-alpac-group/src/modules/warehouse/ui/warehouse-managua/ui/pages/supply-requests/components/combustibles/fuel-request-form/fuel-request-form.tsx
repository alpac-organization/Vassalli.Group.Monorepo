import { useMemo, useState } from "react";
import { m, AnimatePresence, LazyMotion } from "framer-motion";
import {
  Button,
  Dropdown,
  InputText,
  Switch,
  Textarea,
} from "@alpac/design-system";
import { Loader } from "@app/shared/components/loaders/loader";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useForm, Controller } from "react-hook-form";
import { useInventoryStocks } from "@app/modules/warehouse/ui/hooks/warehouse-managua/useInventoryStocks";
import { useWarehouse } from "@app/modules/warehouse/ui/hooks/useWarehouse";
import { hasCombustibleFuel } from "@app/modules/warehouse/domain/enums/equipment.enum";
import { useEquipment } from "@app/modules/warehouse/ui/hooks/warehouse-managua/useEquipment";
import { useCustomer } from "@app/modules/customer/ui/hooks/useCustomer";
import type { CustomerDto } from "@app/modules/customer/domain/ApiContract/Responses/customer-responses/get-customer.response";
import type { InventoryStockDto } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/inventory-stocks/get-inventory-stocks-response";
import type { EquipmentDto } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/get-equipment.response";
import { validateMaxDecimalPlaces } from "@app/shared/utils/number.utils";

const inputClassName =
  "w-full! rounded-md! text-[15px]! text-white! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600! dark:placeholder:text-slate-500!";
const labelClassName = "text-black! dark:text-white!";

interface FuelRequestFormProps {
  isSubmitting?: boolean;
  onSubmit: (data: {
    equipment_id: string;
    warehouse_id?: string;
    product_stock_id: string;
    requested_quantity: number;
    mileage?: number;
    engine_hours?: number;
    justification: string;
    customer_id?: string;
  }) => void | Promise<void | boolean>;
}

interface FuelRequestFormValues {
  equipment_id: string;
  warehouse_id: string;
  product_stock_id: string;
  requested_quantity: string;
  mileage: string;
  engine_hours: string;
  justification: string;
  customer_id: string;
}

export function FuelRequestForm({
  isSubmitting = false,
  onSubmit,
}: FuelRequestFormProps) {
  const { companyId, moduleCode, branchCode, branchId, costCenterId } = useUserStore();

  const CORINTO_BRANCH_CODES = ["ALP-CTO"];
  const isCorinto = CORINTO_BRANCH_CODES.some((code) =>
    (branchCode ?? "").toUpperCase().includes(code),
  );

  const { GetCustomers } = useCustomer();

  const stockPayload =
    companyId && moduleCode
      ? {
        company_id: companyId,
        module_code: moduleCode,
        page_size: 100,
        page_number: 1,
        is_fuel: true,
        cost_center_id: costCenterId || undefined,
      }
      : null;

  const equipmentPayload =
    companyId && moduleCode && branchId
      ? {
        company_id: companyId,
        module_code: moduleCode,
        branch_id: branchId,
        page_size: 100,
        page_number: 1,
      }
      : null;

  const { GetInventoryStocks } = useInventoryStocks(stockPayload);
  const { GetEquipments } = useEquipment(equipmentPayload);

  const { GetWarehouses } = useWarehouse({
    getWarehousesPayload: {
      company_id: companyId ?? "",
      module_code: moduleCode ?? "",
    },
  });

  const customersQuery = GetCustomers(
    { company_id: companyId ?? "", module_code: moduleCode ?? "" },
    { enabled: Boolean(isCorinto && companyId && moduleCode) },
  );

  const customerOptions = useMemo(
    () => {
      const records = (customersQuery.data?.data ?? []) as CustomerDto[];
      if (!Array.isArray(records)) return [];
      return records.map((customer) => ({
        value: customer.customer_id,
        label:
          customer.legal_name?.trim() ||
          
          "Cliente",
      }));
    },
    [customersQuery.data],
  );

  const stocks: InventoryStockDto[] = useMemo(
    () => GetInventoryStocks.data?.data ?? [],
    [GetInventoryStocks.data],
  );

  const equipments: EquipmentDto[] = useMemo(
    () => GetEquipments.data?.data ?? [],
    [GetEquipments.data],
  );

  const [useMileage, setUseMileage] = useState(false);

  const stockOptions = useMemo(
    () =>
      stocks.map((stock) => ({
        value: stock.product_stock_id,
        label:
          stock.product_information?.product_name?.trim() || "Combustible",
      })),
    [stocks],
  );

  const equipmentOptions = useMemo(
    () =>
      equipments
        .filter((equipment) => hasCombustibleFuel(equipment.fuel_types))
        .map((equipment) => ({
          value: equipment.equipment_id,
          label: `${equipment.equipment_code ?? ""} ${equipment.equipment_brand ?? ""} ${equipment.equipment_model ?? ""}`.trim() || "Activo Fijo",
        })),
    [equipments],
  );

  const warehouseOptions = useMemo(
    () =>
      (GetWarehouses.data?.data ?? []).map((warehouse) => ({
        value: warehouse.warehouse_id,
        label: warehouse.code ?? "-",
      })),
    [GetWarehouses.data],
  );

  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FuelRequestFormValues>({
    mode: "onSubmit",
    shouldUnregister: true,
    defaultValues: {
      equipment_id: "",
      warehouse_id: "",
      product_stock_id: "",
      requested_quantity: "",
      mileage: "",
      engine_hours: "",
      justification: "",
      customer_id: "",
    },
  });

  const isStockLoading = GetInventoryStocks.isLoading;
  const isEquipmentLoading = GetEquipments.isLoading;
  const isWarehouseLoading = GetWarehouses.isLoading;

  const onFormSubmit = async (values: FuelRequestFormValues) => {
    const quantity = Number(values.requested_quantity);
    if (!Number.isFinite(quantity) || quantity <= 0) return;
    if (!values.equipment_id.trim() || !values.product_stock_id.trim()) return;
    if (!values.justification.trim()) return;
    if (isCorinto && !values.customer_id.trim()) return;

    const result = await onSubmit({
      equipment_id: values.equipment_id.trim(),
      warehouse_id: values.warehouse_id.trim() || undefined,
      product_stock_id: values.product_stock_id.trim(),
      requested_quantity: quantity,
      mileage: useMileage
        ? (String(values.mileage ?? "").trim() ? Number(values.mileage) : undefined)
        : undefined,
      engine_hours: !useMileage
        ? (String(values.engine_hours ?? "").trim() ? Number(values.engine_hours) : undefined)
        : undefined,
      justification: values.justification.trim(),
      customer_id: values.customer_id?.trim() || undefined,
    });

    if (result !== false) reset();
  };

  return (
    <div className="flex flex-col gap-4">
      {(isStockLoading || isEquipmentLoading || isWarehouseLoading) && (
        <Loader title="Cargando datos..." />
      )}

      <form
        onSubmit={handleSubmit(onFormSubmit)}
        className="flex flex-col gap-4"
      >
        <Controller
          control={control}
          name="equipment_id"
          rules={{ required: "Seleccione un activo fijo" }}
          render={({ field: controllerField }) => (
            <Dropdown
              label="Activo Fijo"
              placeholder="Seleccione un activo fijo"
              options={equipmentOptions}
              value={controllerField.value}
              onChange={controllerField.onChange}
              error={errors.equipment_id?.message}
              appearance="dark"
              labelClassName={labelClassName}
              className={`${inputClassName} h-[42px]! sm:h-[46px]!`}
              disabled={isSubmitting || isEquipmentLoading}
            />
          )}
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Controller
            control={control}
            name="warehouse_id"
            render={({ field: controllerField }) => (
              <Dropdown
                label="Almacén"
                placeholder="Seleccione un almacén"
                options={warehouseOptions}
                value={controllerField.value}
                onChange={controllerField.onChange}
                error={errors.warehouse_id?.message}
                appearance="dark"
                labelClassName={labelClassName}
                className={`${inputClassName} h-[42px]! sm:h-[46px]!`}
                disabled={isSubmitting || isWarehouseLoading}
              />
            )}
          />

          <Controller
            control={control}
            name="product_stock_id"
            rules={{ required: "Seleccione un stock de combustible" }}
            render={({ field: controllerField }) => (
              <Dropdown
                label="Stock de combustible"
                placeholder="Seleccione un stock"
                options={stockOptions}
                value={controllerField.value}
                onChange={controllerField.onChange}
                error={errors.product_stock_id?.message}
                appearance="dark"
                labelClassName={labelClassName}
                className={`${inputClassName} h-[42px]! sm:h-[46px]!`}
                disabled={isSubmitting || isStockLoading}
              />
            )}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <InputText
            label="Cantidad a solicitar"
            type="number"
            step="any"
            inputMode="decimal"
            min={0}
            placeholder="Ej: 14.500"
            className={inputClassName}
            labelClassName={labelClassName}
            {...register("requested_quantity", {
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
            error={errors.requested_quantity?.message}
            disabled={isSubmitting}
          />

          <div className="flex flex-col gap-2">
            <Switch
              checked={useMileage}
              onChange={(e) => setUseMileage(e.target.checked)}
              disabled={isSubmitting}
              trackClassName="relative inline-block w-[40px] h-[24px] shrink-0 rounded-[24px] cursor-pointer bg-[#e9e9ea] dark:bg-slate-600 transition-colors duration-300 group-has-focus-visible:outline group-has-focus-visible:outline-2 group-has-focus-visible:outline-[#007aff] group-has-focus-visible:outline-offset-2 group-has-disabled:opacity-50 group-has-disabled:cursor-not-allowed"
              knobClassName="absolute top-[2px] left-[2px] w-[20px] h-[20px] bg-white rounded-full shadow-[0_2px_4px_rgba(0,0,0,0.3)] transition-transform duration-300 group-has-checked:translate-x-[16px]"
            />
            <LazyMotion features={() => import("framer-motion").then((r) => r.domAnimation)} strict>
              <AnimatePresence mode="wait">
                {useMileage ? (
                  <m.div
                    key="mileage"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15, ease: "easeOut" }}
                  >
                    <InputText
                      label="Kilometraje"
                      placeholder="Ej: 14182.5"
                      type="number"
                      step="any"
                      className={inputClassName}
                      labelClassName={labelClassName}
                      suffix="km"
                      suffixClassName="text-slate-400 text-sm"
                      {...register("mileage", {
                        min: { value: 0, message: "No puede ser negativo" },
                      })}
                      error={errors.mileage?.message}
                      disabled={isSubmitting}
                    />
                  </m.div>
                ) : (
                  <m.div
                    key="hours"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15, ease: "easeOut" }}
                  >
                    <InputText
                      label="Horas motor"
                      type="number"
                      step="any"
                      placeholder="Ej: 1234.23"
                      className={inputClassName}
                      labelClassName={labelClassName}
                      suffix="hrs"
                      suffixClassName="text-slate-400 text-sm"
                      {...register("engine_hours", {
                        min: { value: 0, message: "No puede ser negativo" },
                      })}
                      error={errors.engine_hours?.message}
                      disabled={isSubmitting}
                    />
                  </m.div>
                )}
              </AnimatePresence>
            </LazyMotion>
          </div>
        </div>

        {isCorinto ? (
          <Controller
            control={control}
            name="customer_id"
            rules={{ required: "Seleccione un cliente" }}
            render={({ field: controllerField }) => (
              <Dropdown
                label="Cliente"
                placeholder="Seleccione un cliente"
                options={customerOptions}
                value={controllerField.value}
                onChange={controllerField.onChange}
                error={errors.customer_id?.message}
                appearance="dark"
                labelClassName={labelClassName}
                className={`${inputClassName} h-[42px]! sm:h-[46px]!`}
                disabled={isSubmitting || customersQuery.isPending}
              />
            )}
          />
        ) : null}

        <Textarea
          label="Justificación"
          isRequired
          className={inputClassName}
          labelClassName={labelClassName}
          {...register("justification", {
            required: "La justificación es obligatoria",
          })}
          error={errors.justification?.message}
          placeholder="Describe el motivo de la solicitud de combustible"
          disabled={isSubmitting}
        />

        <div className="flex w-full min-w-0 flex-col gap-2 sm:flex-row sm:justify-end">
          <Button
            type="submit"
            size="giant"
            label={isSubmitting ? "Registrando..." : "Registrar solicitud"}
            disabled={isSubmitting || isStockLoading || isEquipmentLoading || isWarehouseLoading}
            className="w-full! min-w-0! max-w-full! text-[15px]! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!"
          />
        </div>
      </form>
    </div>
  );
}

export default FuelRequestForm;