import { useMemo, useState } from "react";
import {
  Button,
  Dropdown,
  InputText,
  Textarea,
} from "@alpac/design-system";
import { Search, X } from "lucide-react";
import { Loader } from "@app/shared/components/loaders/loader";
import {
  SelectCustomerModal,
  SelectEquipmentModal,
  SelectInventoryStockModal,
  type SelectableCustomer,
} from "@app/shared/components/modals";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useForm, Controller, useWatch } from "react-hook-form";
import { SelectedStockInfoCard } from "@app/modules/warehouse/ui/warehouse-managua/ui/components/selected-stock-info-card/selected-stock-info-card";
import { SelectedEquipmentInfoCard } from "@app/modules/warehouse/ui/warehouse-managua/ui/components/selected-equipment-info-card/selected-equipment-info-card";
import { useWarehouse } from "@app/modules/warehouse/ui/hooks/useWarehouse";
import type { InventoryStockDto } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/inventory-stocks/get-inventory-stocks-response";
import type { EquipmentDto } from "@app/shared/services/equipment";
import { validateMaxDecimalPlaces } from "@app/shared/utils/number.utils";
import { FORM_INPUT_CLASS_NAME as inputClassName, FORM_LABEL_CLASS_NAME as labelClassName } from "@app/shared/constants";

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
  const { companyId, moduleCode, branchCode, branchId, costCenterId } =
    useUserStore();

  const CORINTO_BRANCH_CODES = ["ALP-CTO"];
  const isCorinto = CORINTO_BRANCH_CODES.some((code) =>
    (branchCode ?? "").toUpperCase().includes(code),
  );

  const { GetWarehouses } = useWarehouse({
    getWarehousesPayload: {
      company_id: companyId ?? "",
      module_code: moduleCode ?? "",
    },
  });

  const [isEquipmentModalOpen, setIsEquipmentModalOpen] = useState(false);
  const [selectedEquipment, setSelectedEquipment] =
    useState<EquipmentDto | null>(null);
  const [isFuelStockModalOpen, setIsFuelStockModalOpen] = useState(false);
  const [selectedStock, setSelectedStock] =
    useState<InventoryStockDto | null>(null);
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] =
    useState<SelectableCustomer | null>(null);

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

  const isWarehouseLoading = GetWarehouses.isLoading;
  const watchedRequestedQuantity = useWatch({
    control,
    name: "requested_quantity",
  });

  const rawTracksOdometer = Boolean(selectedEquipment?.tracks_odometer);
  const rawTracksHourmeter = Boolean(selectedEquipment?.tracks_hourmeter);

  // Nunca mostrar ambos campos a la vez: si el tipo tiene ambos flags activos,
  // priorizamos kilometraje para vehículos/camiones/camionetas y horómetro para maquinaria.
  const meterMode: "odometer" | "hourmeter" | "none" = useMemo(() => {
    if (!selectedEquipment) return "none";
    if (rawTracksOdometer && !rawTracksHourmeter) return "odometer";
    if (rawTracksHourmeter && !rawTracksOdometer) return "hourmeter";
    if (rawTracksOdometer && rawTracksHourmeter) {
      const descriptor = `${selectedEquipment.equipment_type_name ?? ""} ${selectedEquipment.equipment_type_code ?? ""} ${selectedEquipment.equipment_brand ?? ""} ${selectedEquipment.equipment_model ?? ""}`
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
      const isRoadVehicle =
        descriptor.includes("vehiculo") ||
        descriptor.includes("camion") ||
        descriptor.includes("camioneta") ||
        descriptor.includes("pickup") ||
        descriptor.includes("hilux") ||
        descriptor.includes("nissan");
      return isRoadVehicle ? "odometer" : "hourmeter";
    }
    return "none";
  }, [selectedEquipment, rawTracksOdometer, rawTracksHourmeter]);

  const tracksOdometer = meterMode === "odometer";
  const tracksHourmeter = meterMode === "hourmeter";

  const maxTankCapacity =
    selectedEquipment?.tank_capacity_liters != null &&
    selectedEquipment.tank_capacity_liters > 0
      ? selectedEquipment.tank_capacity_liters
      : null;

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
      mileage: tracksOdometer
        ? String(values.mileage ?? "").trim()
          ? Number(values.mileage)
          : undefined
        : undefined,
      engine_hours: tracksHourmeter
        ? String(values.engine_hours ?? "").trim()
          ? Number(values.engine_hours)
          : undefined
        : undefined,
      justification: values.justification.trim(),
      customer_id: values.customer_id?.trim() || undefined,
    });

    if (result !== false) {
      reset();
      setSelectedEquipment(null);
      setSelectedStock(null);
      setSelectedCustomer(null);
    }
  };

  const selectedCustomerLabel = selectedCustomer
    ? [selectedCustomer.legal_name, selectedCustomer.cif_code]
        .filter(Boolean)
        .join(" · ")
    : "";

  const selectedEquipmentLabel = selectedEquipment
    ? [
        selectedEquipment.equipment_code,
        [selectedEquipment.equipment_brand, selectedEquipment.equipment_model]
          .filter(Boolean)
          .join(" "),
      ]
        .filter(Boolean)
        .join(" · ")
    : "";

  const selectedStockLabel = selectedStock
    ? selectedStock.product_information?.product_name?.trim() || "Combustible"
    : "";

  const fuelUnitSuffix =
    selectedStock?.product_information?.unit_measure_information?.name?.trim() ||
    selectedStock?.product_information?.unit_measure_information?.symbol?.trim() ||
    undefined;

  return (
    <div className="flex flex-col gap-4">
      {isWarehouseLoading && <Loader title="Cargando datos..." />}

      <form
        onSubmit={handleSubmit(onFormSubmit)}
        className="flex flex-col gap-4"
      >
        <Controller
          control={control}
          name="equipment_id"
          rules={{ required: "Seleccione un equipo" }}
          render={({ field: controllerField }) => (
            <div className="flex flex-col gap-1.5">
              <div className="flex w-full items-end gap-2">
                <div className="min-w-0 flex-1">
                  <InputText
                    label="Equipo"
                    placeholder="Selecciona un equipo..."
                    value={selectedEquipmentLabel}
                    readOnly
                    onClick={() =>
                      !isSubmitting && setIsEquipmentModalOpen(true)
                    }
                    labelClassName={labelClassName}
                    className={`${inputClassName} cursor-pointer!`}
                    disabled={isSubmitting}
                  />
                </div>

                <Button
                  type="button"
                  size="medium"
                  disabled={isSubmitting}
                  icon={<Search size={16} />}
                  label=""
                  onClick={() => setIsEquipmentModalOpen(true)}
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
                      setSelectedEquipment(null);
                      controllerField.onChange("");
                    }}
                    className="h-12! w-12! shrink-0 rounded-md! bg-slate-500! text-white! hover:bg-rose-600! dark:bg-slate-700!"
                  />
                ) : null}
              </div>

              {errors.equipment_id?.message ? (
                <span className="text-xs text-rose-500">
                  {errors.equipment_id.message}
                </span>
              ) : null}

              {selectedEquipment ? (
                <SelectedEquipmentInfoCard
                  equipment={selectedEquipment}
                  requestedLiters={Number(watchedRequestedQuantity)}
                  unitLabel={fuelUnitSuffix}
                />
              ) : null}

              <SelectEquipmentModal
                isOpen={isEquipmentModalOpen}
                onClose={() => setIsEquipmentModalOpen(false)}
                selectionType="single"
                onlyCombustible
                allowEmptyConfirm={false}
                selectedIds={
                  controllerField.value ? [controllerField.value] : []
                }
                branchId={branchId || undefined}
                title="Seleccionar equipo"
                description="Busca y selecciona el equipo para la solicitud de combustible."
                tableTitle="Equipos disponibles"
                onSelect={(items) => {
                  const chosen = items[0] ?? null;
                  setSelectedEquipment(chosen);
                  controllerField.onChange(chosen?.equipment_id ?? "");
                }}
              />
            </div>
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
            rules={{ required: "Seleccione un combustible" }}
            render={({ field: controllerField }) => (
              <div className="flex flex-col gap-1">
                <div className="flex w-full items-end gap-2">
                  <div className="min-w-0 flex-1">
                    <InputText
                      label="Stock de combustible"
                      placeholder="Selecciona un combustible..."
                      value={selectedStockLabel}
                      readOnly
                      onClick={() =>
                        !isSubmitting && setIsFuelStockModalOpen(true)
                      }
                      labelClassName={labelClassName}
                      className={`${inputClassName} cursor-pointer!`}
                      disabled={isSubmitting}
                    />
                  </div>

                  <Button
                    type="button"
                    size="medium"
                    disabled={isSubmitting}
                    icon={<Search size={16} />}
                    label=""
                    onClick={() => setIsFuelStockModalOpen(true)}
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
                        setSelectedStock(null);
                        controllerField.onChange("");
                      }}
                      className="h-12! w-12! shrink-0 rounded-md! bg-slate-500! text-white! hover:bg-rose-600! dark:bg-slate-700!"
                    />
                  ) : null}
                </div>

                {errors.product_stock_id?.message ? (
                  <span className="text-xs text-rose-500">
                    {errors.product_stock_id.message}
                  </span>
                ) : null}

                <SelectInventoryStockModal
                  isOpen={isFuelStockModalOpen}
                  onClose={() => setIsFuelStockModalOpen(false)}
                  selectionType="single"
                  isFuel
                  costCenterId={costCenterId || undefined}
                  selectedIds={
                    controllerField.value ? [controllerField.value] : []
                  }
                  allowEmptyConfirm={false}
                  title="Seleccionar combustible"
                  description="Consulta las existencias de combustible en tiempo real y selecciona uno."
                  tableTitle="Combustibles disponibles"
                  onSelect={(items) => {
                    const chosen = items[0] ?? null;
                    setSelectedStock(chosen);
                    controllerField.onChange(chosen?.product_stock_id ?? "");
                  }}
                />
              </div>
            )}
          />
        </div>

        {selectedStock ? (
          <SelectedStockInfoCard
            stock={selectedStock}
            requestedQuantity={Number(watchedRequestedQuantity)}
          />
        ) : null}

        <div
          className={`grid grid-cols-1 gap-4 ${
            tracksOdometer || tracksHourmeter ? "md:grid-cols-2" : ""
          }`}
        >
          <InputText
            label={
              maxTankCapacity
                ? `Cantidad a solicitar (máx. ${maxTankCapacity}${fuelUnitSuffix ? ` ${fuelUnitSuffix}` : ""})`
                : "Cantidad a solicitar"
            }
            type="number"
            step="any"
            inputMode="decimal"
            min={0}
            max={maxTankCapacity ?? undefined}
            placeholder={
              maxTankCapacity ? `Máx: ${maxTankCapacity}` : "Ej: 14.500"
            }
            suffix={fuelUnitSuffix}
            suffixClassName="text-slate-400 text-xs"
            className={inputClassName}
            labelClassName={labelClassName}
            {...register("requested_quantity", {
              required: "La cantidad es obligatoria",
              min: {
                value: 0.001,
                message: "La cantidad debe ser mayor o igual a 0.001",
              },
              validate: {
                decimals: (value) =>
                  validateMaxDecimalPlaces(
                    value,
                    3,
                    "La cantidad admite máximo 3 decimales",
                  ),
                tankCapacity: (value) => {
                  if (!maxTankCapacity) return true;
                  const num = Number(value);
                  if (!Number.isFinite(num)) return true;
                  return (
                    num <= maxTankCapacity ||
                    `La cantidad supera la capacidad máxima del tanque (${maxTankCapacity}${fuelUnitSuffix ? ` ${fuelUnitSuffix}` : ""})`
                  );
                },
              },
              valueAsNumber: true,
            })}
            error={errors.requested_quantity?.message}
            disabled={isSubmitting}
          />

          {tracksOdometer ? (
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
                required: "El kilometraje es obligatorio",
                min: { value: 0, message: "No puede ser negativo" },
              })}
              error={errors.mileage?.message}
              disabled={isSubmitting}
            />
          ) : null}

          {tracksHourmeter ? (
            <InputText
              label="Horas motor (Horómetro)"
              type="number"
              step="any"
              placeholder="Ej: 1234.23"
              className={inputClassName}
              labelClassName={labelClassName}
              suffix="hrs"
              suffixClassName="text-slate-400 text-sm"
              {...register("engine_hours", {
                required: "El horómetro es obligatorio",
                min: { value: 0, message: "No puede ser negativo" },
              })}
              error={errors.engine_hours?.message}
              disabled={isSubmitting}
            />
          ) : null}
        </div>

        {isCorinto ? (
          <Controller
            control={control}
            name="customer_id"
            rules={{ required: "Seleccione un cliente" }}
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
                      labelClassName={labelClassName}
                      className={`${inputClassName} cursor-pointer!`}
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

                {errors.customer_id?.message ? (
                  <span className="text-xs text-rose-500">
                    {errors.customer_id.message}
                  </span>
                ) : null}

                <SelectCustomerModal
                  isOpen={isCustomerModalOpen}
                  onClose={() => setIsCustomerModalOpen(false)}
                  selectionType="single"
                  selectedIds={
                    controllerField.value ? [controllerField.value] : []
                  }
                  title="Seleccionar cliente"
                  description="Busca y selecciona el cliente para la solicitud de combustible."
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
            disabled={isSubmitting || isWarehouseLoading}
            className="w-full! min-w-0! max-w-full! text-[15px]! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!"
          />
        </div>
      </form>
    </div>
  );
}
