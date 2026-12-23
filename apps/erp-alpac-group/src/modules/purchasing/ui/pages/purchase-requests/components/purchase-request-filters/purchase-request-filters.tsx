import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import {
	Button,
	DatePicker,
	Dropdown,
	InputText,
	SectionHeader,
} from "@alpac/design-system";
import { PurchaseRequestStatusOptions } from "@app/modules/purchasing/domain/enums/purchase-request-status.enum";
import type { PurchaseRequestStatusType } from "@app/modules/purchasing/domain/enums/purchase-request-status.enum";
import { OwnershipFilterOptions } from "@app/modules/purchasing/domain/enums/ownership-filter.enum";
import { useAreas } from "@app/modules/admin/ui/hooks/areas/useAreas";
import { useCompanies } from "@app/modules/auth/ui/hooks/useCompanies";
import { useUserStore } from "@app/shared/stores/useUserStore";
import type {
	PurchaseRequestFilterForm,
	PurchaseRequestFiltersProps,
} from "./purchase-request-filters.types";
import { FORM_LABEL_CLASS_NAME as labelClassName } from "@app/shared/constants";

const inputClassName =
	"w-full! rounded-md! text-[16px]! sm:text-[15px]! text-white! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600! dark:placeholder:text-slate-500!";
const dropdownClassName =
	"w-full! focus:ring-2! focus:ring-green-50/50! rounded-md! text-[16px]! sm:text-[15px]! text-white! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600!";

const statusOptions = PurchaseRequestStatusOptions.map((option) => ({
	label: option.label,
	value: option.textValue,
}));

const ownershipOptions = OwnershipFilterOptions.map((option) => ({
	label: option.label,
	value: option.value,
}));

const defaultFilterForm: PurchaseRequestFilterForm = {
	code: "",
	status: null,
	date: null,
	area_id: null,
	branch_id: null,
	ownership: null,
};

export const PurchaseRequestFilters = ({
	codeLabel,
	codePlaceholder,
	isAdministrator,
	currentBranchId,
	onApplyFilters,
	onClearFilters,
}: PurchaseRequestFiltersProps) => {
	const { companyId, moduleCode } = useUserStore();
	const { register, control, handleSubmit, reset } = useForm<PurchaseRequestFilterForm>({
		defaultValues: defaultFilterForm,
	});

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

	useEffect(() => {
		reset(defaultFilterForm);
	}, [currentBranchId, companyId, moduleCode, reset]);

	const handleClear = () => {
		reset(defaultFilterForm);
		onClearFilters();
	};

	return (
		<>
			<div className="flex justify-between items-center pt-4 pb-4 border-t border-t-slate-600 dark:border-t-neutral-600">
				<div className="flex flex-col justify-center">
					<SectionHeader
						title="Filtros"
						subtitle="Refina los resultados según tus preferencias"
					/>
				</div>
			</div>

			<form
				onSubmit={handleSubmit(onApplyFilters)}
				className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 items-end mb-4!"
			>
				<InputText
					label={codeLabel}
					placeholder={codePlaceholder}
					className={inputClassName}
					labelClassName={labelClassName}
					{...register("code")}
				/>

				<Controller
					control={control}
					name="status"
					render={({ field }) => (
						<Dropdown
							label="Estado"
							placeholder="Seleccione..."
							appearance="dark"
							options={statusOptions}
							value={field.value ?? ""}
							onChange={(value) =>
								field.onChange(
									value === "" || value == null
										? null
										: (value as PurchaseRequestStatusType),
								)
							}
							className={dropdownClassName}
							labelClassName={labelClassName}
							valueClassName={labelClassName}
						/>
					)}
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
									disablePortal: false,
									sx: { zIndex: 2000 },
								},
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
								placeholder="Seleccione un área"
								appearance="dark"
								options={areaOptions}
								value={field.value}
								onChange={(value) => field.onChange(value)}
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
								value={field.value}
								onChange={(value) => field.onChange(value)}
								className={dropdownClassName}
								labelClassName={labelClassName}
								valueClassName={labelClassName}
							/>
						)}
					/>
				) : null}

				<Controller
					control={control}
					name="ownership"
					render={({ field }) => (
						<Dropdown
							label="Propiedad"
							placeholder="Seleccione..."
							appearance="dark"
							options={ownershipOptions}
							value={field.value}
							onChange={(value) =>
								field.onChange(value === "" || value == null ? null : Number(value))
							}
							className={dropdownClassName}
							labelClassName={labelClassName}
							valueClassName={labelClassName}
						/>
					)}
				/>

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
					onClick={handleClear}
					className="w-full! text-[15px]! rounded-md! text-white! bg-slate-500! dark:bg-slate-700!"
				/>
			</form>
		</>
	);
};
