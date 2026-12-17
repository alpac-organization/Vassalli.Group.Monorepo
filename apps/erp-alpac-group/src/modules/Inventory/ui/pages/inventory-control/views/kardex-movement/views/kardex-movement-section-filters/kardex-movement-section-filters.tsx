import { useEffect, useState } from "react";
import dayjs from "dayjs";
import { Controller, useForm, useWatch } from "react-hook-form";
import { DatePicker, Dropdown, InputText } from "@alpac/design-system";
import { FilterBar } from "@app/shared/components/filters/filter-bar/filter-bar";
import type { FilterBarItem } from "@app/shared/components/filters/filter-bar/filter-bar.types";
import {
   dropdownClassName,
   inputClassName,
   labelClassName,
} from "@app/modules/purchasing/ui/pages/supplier/utils/style";

import { useUserStore } from "@app/shared/stores/useUserStore";
import { RoleEnum } from "@app/core/enums/role.enum";
import { useProduct } from "@app/modules/product/ui/hooks/useProduct";
import { CategoryType } from "@app/modules/product/domain/enums/category-type.enum";
import { useCompanies } from "@app/modules/auth/ui/hooks/useCompanies";
import { useCostCenters } from "@app/modules/admin/ui/hooks/cost-centers/useCostCenters";
import {
   DEFAULT_KARDEX_MOVEMENT_FILTERS,
   getKardexTypeOptions,
   getMovementTypeOptions,
   getReferenceTypeOptions,
} from "../../kardex-movement.variants";
import {
   GetBranchesOptions,
   GetCostCenterOptions,
   GetProductCategoryOptions,
} from "../../../stock-control/stock-control.variants";

import type { KardexMovementSectionFiltersProps } from "./kardex-movement-section-filters.types";
import type { KardexMovementFilters } from "../../kardex-movements.types";
import type { KardexMovementTypeEnum } from "@app/core/enums/kardex-movement-type.enum";
import type { KardexTypeEnum } from "@app/core/enums/kardex-type.enum";
import type { ReferenceTypeEnum } from "@app/core/enums/reference-type.enum";

export const KardexMovementSectionFilters = function (
   props: KardexMovementSectionFiltersProps,
) {
   const [dateError, setDateError] = useState<string | null>(null);
   const { companyId, moduleCode, role } = useUserStore();

   const isAdministrator = role === RoleEnum.ADMINISTRATOR;
   const canFilterByCostCenter = isAdministrator || role === RoleEnum.MANAGER;

   const { control, handleSubmit, reset, setValue, getValues, register } =
      useForm<KardexMovementFilters>({
         defaultValues: props.filters,
      });

   const watchedValues = useWatch({ control });

   useEffect(() => {
      reset(props.filters);
   }, [props.filters, reset]);

   const { GetProductCategories } = useProduct({
      getProductCategoryPayload: {
         company_id: companyId,
         module_code: moduleCode,
         category_type: CategoryType.Operational.textValue,
      },
   });

   const { GetBranchesQuery } = useCompanies({
      company_id: isAdministrator ? companyId : "",
   });

   const { GetCostCentersByBranch } = useCostCenters({
      getCostCentersByBranchPayload: canFilterByCostCenter
         ? {
              company_id: companyId,
              module_code: moduleCode,
              only_operational: true,
           }
         : undefined,
   });

   const {
      isPending,
      isFetching,
      data: productCategoriesData,
   } = GetProductCategories;

   const categoryOptions = GetProductCategoryOptions(productCategoriesData ?? []);
   const movementTypeOptions = getMovementTypeOptions();
   const kardexTypeOptions = getKardexTypeOptions();
   const referenceTypeOptions = getReferenceTypeOptions();
   const branchOptions = GetBranchesOptions(GetBranchesQuery.data ?? []);
   const costCenterOptions = GetCostCenterOptions(
      GetCostCentersByBranch.data ?? [],
   );

   const applyValues = (values: KardexMovementFilters): boolean => {
      if (values.date_from && values.date_to) {
         const from = dayjs(values.date_from as dayjs.ConfigType);
         const to = dayjs(values.date_to as dayjs.ConfigType);

         if (from.isValid() && to.isValid() && from.isAfter(to, "day")) {
            setDateError("La fecha desde no puede ser mayor que la fecha hasta.");
            return false;
         }
      }

      const sanitizedValues: KardexMovementFilters = {
         ...values,
         branch_id: isAdministrator ? values.branch_id : undefined,
         cost_center_id: canFilterByCostCenter ? values.cost_center_id : undefined,
      };

      setDateError(null);
      props.onApply(sanitizedValues);
      reset(sanitizedValues);
      return true;
   };

   const handleFormSubmit = (event?: React.FormEvent<HTMLFormElement>) => {
      if (event) {
         void handleSubmit((values) => {
            applyValues(values);
         })(event);
         return;
      }
      return applyValues(getValues());
   };

   const handleClear = () => {
      setDateError(null);
      reset(DEFAULT_KARDEX_MOVEMENT_FILTERS);
      props.onClear();
   };

   const handleClearAdvanced = () => {
      setDateError(null);
      setValue("branch_id", "");
      setValue("cost_center_id", "");
      setValue("kardex_type", null);
      setValue("date_from", null);
      setValue("date_to", null);
      applyValues({
         ...getValues(),
         branch_id: "",
         cost_center_id: "",
         kardex_type: null,
         date_from: null,
         date_to: null,
      });
   };

   const clearSingleField = <K extends keyof KardexMovementFilters>(
      field: K,
      emptyValue: KardexMovementFilters[K],
   ) => {
      setValue(field, emptyValue as never);
      applyValues({
         ...getValues(),
         [field]: emptyValue,
      });
   };

   const branchLabel = branchOptions.find(
      (opt) => opt.value === watchedValues.branch_id,
   )?.label;
   const costCenterLabel = costCenterOptions.find(
      (opt) => opt.value === watchedValues.cost_center_id,
   )?.label;
   const kardexTypeLabel = kardexTypeOptions.find(
      (opt) => opt.value === watchedValues.kardex_type,
   )?.label;
   const dateFromLabel = watchedValues.date_from
      ? dayjs(watchedValues.date_from as dayjs.ConfigType).format("DD/MM/YYYY")
      : null;
   const dateToLabel = watchedValues.date_to
      ? dayjs(watchedValues.date_to as dayjs.ConfigType).format("DD/MM/YYYY")
      : null;

   const filterItems: FilterBarItem[] = [
      {
         id: "product_code",
         content: (
            <InputText
               label="Código producto"
               placeholder="ALP-MGA-01-01-001"
               className={inputClassName}
               labelClassName={labelClassName}
               {...register("product_code")}
            />
         ),
      },
      {
         id: "movement_type",
         content: (
            <Controller
               name="movement_type"
               control={control}
               render={({ field }) => (
                  <Dropdown
                     label="Tipo movimiento"
                     value={field.value ?? ""}
                     options={movementTypeOptions}
                     onChange={(value) =>
                        field.onChange(
                           value
                              ? (String(value) as KardexMovementTypeEnum)
                              : null,
                        )
                     }
                     placeholder="Todos"
                     appearance="dark"
                     labelClassName={labelClassName}
                     className={dropdownClassName}
                  />
               )}
            />
         ),
      },
      {
         id: "category_id",
         content: (
            <Controller
               name="category_id"
               control={control}
               render={({ field }) => (
                  <Dropdown
                     isLoading={isPending || isFetching}
                     label="Categoría"
                     value={field.value ?? ""}
                     options={categoryOptions}
                     onChange={(value) =>
                        field.onChange(value ? String(value) : "")
                     }
                     placeholder="Todas"
                     appearance="dark"
                     labelClassName={labelClassName}
                     className={dropdownClassName}
                  />
               )}
            />
         ),
      },
      {
         id: "reference_type",
         content: (
            <Controller
               name="reference_type"
               control={control}
               render={({ field }) => (
                  <Dropdown
                     label="Documento"
                     value={field.value ?? ""}
                     options={referenceTypeOptions}
                     onChange={(value) =>
                        field.onChange(
                           value ? (String(value) as ReferenceTypeEnum) : null,
                        )
                     }
                     placeholder="Todos"
                     appearance="dark"
                     labelClassName={labelClassName}
                     className={dropdownClassName}
                  />
               )}
            />
         ),
      },
      ...(isAdministrator
         ? [
              {
                 id: "branch_id",
                 activeLabel: branchLabel ? `Sucursal: ${branchLabel}` : null,
                 onClear: () => clearSingleField("branch_id", ""),
                 content: (
                    <Controller
                       name="branch_id"
                       control={control}
                       render={({ field }) => (
                          <Dropdown
                             isLoading={
                                GetBranchesQuery.isPending ||
                                GetBranchesQuery.isFetching
                             }
                             label="Sucursal"
                             value={field.value ?? ""}
                             options={branchOptions}
                             onChange={(value) =>
                                field.onChange(value ? String(value) : "")
                             }
                             placeholder="Seleccionar sucursal"
                             appearance="dark"
                             labelClassName={labelClassName}
                             className={dropdownClassName}
                          />
                       )}
                    />
                 ),
              },
           ]
         : []),
      ...(canFilterByCostCenter
         ? [
              {
                 id: "cost_center_id",
                 activeLabel: costCenterLabel
                    ? `Centro de costo: ${costCenterLabel}`
                    : null,
                 onClear: () => clearSingleField("cost_center_id", ""),
                 content: (
                    <Controller
                       name="cost_center_id"
                       control={control}
                       render={({ field }) => (
                          <Dropdown
                             isLoading={
                                GetCostCentersByBranch.isPending ||
                                GetCostCentersByBranch.isFetching
                             }
                             label="Centro de costo"
                             value={field.value ?? ""}
                             options={costCenterOptions}
                             onChange={(value) =>
                                field.onChange(value ? String(value) : "")
                             }
                             placeholder="Seleccionar centro de costo"
                             appearance="dark"
                             labelClassName={labelClassName}
                             className={dropdownClassName}
                          />
                       )}
                    />
                 ),
              },
           ]
         : []),
      {
         id: "kardex_type",
         activeLabel: kardexTypeLabel ? `Tipo Kardex: ${kardexTypeLabel}` : null,
         onClear: () => clearSingleField("kardex_type", null),
         content: (
            <Controller
               name="kardex_type"
               control={control}
               render={({ field }) => (
                  <Dropdown
                     label="Tipo Kardex"
                     value={field.value ?? ""}
                     options={kardexTypeOptions}
                     onChange={(value) =>
                        field.onChange(
                           value ? (String(value) as KardexTypeEnum) : null,
                        )
                     }
                     placeholder="Seleccionar tipo Kardex"
                     appearance="dark"
                     labelClassName={labelClassName}
                     className={dropdownClassName}
                  />
               )}
            />
         ),
      },
      {
         id: "date_from",
         activeLabel: dateFromLabel ? `Desde: ${dateFromLabel}` : null,
         onClear: () => clearSingleField("date_from", null),
         content: (
            <Controller
               name="date_from"
               control={control}
               render={({ field }) => (
                  <DatePicker
                     label="Desde"
                     labelAbove
                     format="DD/MM/YYYY"
                     value={field.value ?? null}
                     onChange={(value) => {
                        field.onChange(value);
                        setDateError(null);
                     }}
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
         ),
      },
      {
         id: "date_to",
         activeLabel: dateToLabel ? `Hasta: ${dateToLabel}` : null,
         onClear: () => clearSingleField("date_to", null),
         content: (
            <Controller
               name="date_to"
               control={control}
               render={({ field }) => (
                  <DatePicker
                     label="Hasta"
                     labelAbove
                     format="DD/MM/YYYY"
                     value={field.value ?? null}
                     onChange={(value) => {
                        field.onChange(value);
                        setDateError(null);
                     }}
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
         ),
      },
   ];

   return (
      <FilterBar
         headerTitle="Filtros de búsqueda"
         headerSubtitle="Utiliza los filtros de búsqueda para localizar movimientos por sucursal, centro de costo, producto o periodo."
         items={filterItems}
         onSubmit={handleFormSubmit}
         onClear={handleClear}
         onClearAdvanced={handleClearAdvanced}
         error={dateError}
         modalTitle="Más filtros de Kardex"
         modalDescription="Filtra por sucursal, centro de costo, tipo de Kardex o rango de fechas."
      />
   );
};
