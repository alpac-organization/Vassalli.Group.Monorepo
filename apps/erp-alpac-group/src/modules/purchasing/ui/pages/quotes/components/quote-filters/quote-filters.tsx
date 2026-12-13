import { Button, DatePicker, Dropdown, InputText } from "@alpac/design-system";
import { Controller, useForm } from "react-hook-form";
import { CompanyMatadata, type CompanyType } from "@app/core/enums/company.enum";
import { RoleEnum } from "@app/core/enums/role.enum";
import { useAreas } from "@app/modules/admin/ui/hooks/areas/useAreas";
import { useCompanies } from "@app/modules/auth/ui/hooks/useCompanies";
import { useUserStore } from "@app/shared/stores/useUserStore";
import type {
   QuoteFilterForm,
   QuoteFiltersProps,
} from "@app/modules/purchasing/ui/pages/quotes/components/quote-filters/quote-filters.types";

const inputClassName =
   "w-full! rounded-md! text-[15px]! text-white! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600! dark:placeholder:text-slate-500!";
const dropdownClassName =
   "w-full! focus:ring-2! focus:ring-green-50/50! rounded-md! text-[16px]! sm:text-[15px]! text-white! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600!";
const labelClassName = "text-black! dark:text-white!";

export const defaultQuoteFilterForm: QuoteFilterForm = {
   code: "",
   date: null,
   area_id: null,
   branch_id: null,
};

export const QuoteFilters = ({
   codeLabel = "N° Solicitud",
   codeExample = "MGA-REQ-01",
   codePlaceholder,
   defaultValues = defaultQuoteFilterForm,
   onApply,
   onClear,
}: QuoteFiltersProps) => {

   const { companyAlias, companyId, moduleCode, role } = useUserStore();
   const isAdministrator = role === RoleEnum.ADMINISTRATOR;

   const { GetAreasByCompany } = useAreas({
      company_id: isAdministrator ? companyId : "",
      module_code: moduleCode ?? "",
   });

   const { GetBranchesQuery } = useCompanies({
      company_id: isAdministrator ? companyId : "",
   });

   const areaOptions = (GetAreasByCompany.data ?? []).map((area) => ({
      label: area.work_area_name,
      value: area.work_area_id,
   }));

   const branchOptions = (GetBranchesQuery.data ?? []).map((branch) => ({
      label: branch.branch_name,
      value: branch.branch_id,
   }));

   const companyAcronym =
      CompanyMatadata[companyAlias.toUpperCase() as CompanyType]?.acronym ??
      CompanyMatadata.ALPAC.acronym;

   const { register, control, handleSubmit, reset } = useForm<QuoteFilterForm>({
      defaultValues,
   });

   const handleApplyFilters = (data: QuoteFilterForm) => {
      onApply({
         code: data?.code?.trim() || undefined,
         date: data?.date,
         area_id: isAdministrator ? data?.area_id || undefined : undefined,
         branch_id: isAdministrator ? data?.branch_id || undefined : undefined,
      });
   };

   const handleClearFilters = () => {
      reset(defaultValues);
      onClear();
   };

   return (
      <div className="flex flex-col gap-4">
         <div className="flex justify-between items-center">
            <div className="flex flex-col justify-center">
               <h3 className="p-0! m-0!">Filtros</h3>
            </div>
         </div>

         <form
            onSubmit={handleSubmit(handleApplyFilters)}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 items-end mb-4!"
         >
            <InputText
               label={codeLabel}
               placeholder={codePlaceholder ?? `Ej. ${companyAcronym}-${codeExample}`}
               className={inputClassName}
               labelClassName={labelClassName}
               {...register("code")}
            />

            <Controller
					control={control}
					name="date"
					render={({ field }) => (
						<DatePicker
							label="Mes"
							labelAbove
							views={["year", "month"]}
							openTo="month"
							format="MMMM YYYY"
							disableFuture
							className={inputClassName}
							value={field.value}
							onChange={(value) => field.onChange(value)}
							slotProps={{
								popper: {
									disablePortal: false, sx: { zIndex: 2000 }
								}
							}}
						/>
					)}
				/>

            {isAdministrator ? (
               <Controller
                  control={control}
                  name="area_id"
                  render={({ field }) => (
                     <Dropdown
                        label="Área"
                        placeholder="Todas las áreas"
                        appearance="dark"
                        options={areaOptions}
                        value={field.value ?? ""}
                        onChange={(value) => field.onChange(value || null)}
                        className={dropdownClassName}
                        labelClassName={labelClassName}
                        valueClassName={labelClassName}
                     />
                  )}
               />
            ) : null}

            {isAdministrator ? (
               <Controller
                  control={control}
                  name="branch_id"
                  render={({ field }) => (
                     <Dropdown
                        label="Sucursal"
                        placeholder="Todas las sucursales"
                        appearance="dark"
                        options={branchOptions}
                        value={field.value ?? ""}
                        onChange={(value) => field.onChange(value || null)}
                        className={dropdownClassName}
                        labelClassName={labelClassName}
                        valueClassName={labelClassName}
                     />
                  )}
               />
            ) : null}

            <Button
               type="submit"
               size="giant"
               label="Aplicar filtros"
               className="w-full! text-[15px]! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!"
            />

            <Button
               type="button"
               size="giant"
               label="Limpiar filtros"
               onClick={handleClearFilters}
               className="w-full! text-[15px]! rounded-md! text-white! bg-slate-500! dark:bg-slate-700!"
            />
         </form>
      </div>
   );
};
