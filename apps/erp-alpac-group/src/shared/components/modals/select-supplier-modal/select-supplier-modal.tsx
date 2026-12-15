import { useCallback, useMemo, useState } from "react";
import {
	Badges,
	Button,
	DataTable,
	Dropdown,
	InputText,
	Modal,
	Pagination,
	ScrollArea,
} from "@alpac/design-system";
import { X } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";

import type { GetSuppliersResponse } from "@app/modules/purchasing/domain/ApiContract/Responses/supplier/get-suppliers-response";
import type { GetSuppliersRequest } from "@app/modules/purchasing/domain/ApiContract/Requests/supplier/get-suppliers-request";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useSupplier } from "@app/modules/purchasing/ui/hooks/supplier/useSupplier";
import { FilterActions } from "@app/shared/components/filters/filter-actions/filter-actions";
import {
	ConstitutionEnum,
	ConstitutionOptions,
} from "@app/core/enums/constitution.enum";
import {
	formatIdentificationNumber,
	formatRuc,
} from "@app/shared/utils/string.utils";
import { isValidateValue } from "@app/shared/utils/values.utils";
import {
	inputClassName,
	labelClassName,
	dropdownClassName,
} from "@app/modules/purchasing/ui/pages/supplier/utils/style";
import { SupplierDetailsModal } from "@app/modules/purchasing/ui/pages/supplier/components/supplier-details-modal/supplier-details-modal";

import type { SelectSupplierModalProps } from "./select-supplier-modal.types";
import {
	buildSupplierColumns,
	buildSupplierListFilters,
	DEFAULT_SUPPLIER_FILTER_VALUES,
	getDefaultSupplierModalDescription,
	sanitizeSupplierFilterPayload,
	SELECT_SUPPLIER_PAGE_SIZE,
} from "./select-supplier-modal.utils";

const primaryButtonClassName =
	"text-[15px]! rounded-md! px-6! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!";
const secondaryButtonClassName =
	"text-[15px]! rounded-md! px-6! text-white! bg-slate-500! hover:bg-slate-600! dark:bg-slate-700! dark:hover:bg-slate-600!";

export function SelectSupplierModal({
	isOpen,
	onClose,
	onSelect,
	selectionType = "single",
	excludeSupplierIds = [],
	title,
	description,
	tableTitle = "Proveedores",
	confirmLabel,
}: SelectSupplierModalProps) {
	const { companyId, moduleCode } = useUserStore();

	const [error, setError] = useState("");
	const [tempSelected, setTempSelected] =
		useState<GetSuppliersResponse | null>(null);
	const [tempSelectedMultiple, setTempSelectedMultiple] = useState<
		GetSuppliersResponse[]
	>([]);
	const [filters, setFilters] = useState<GetSuppliersRequest>(() =>
		buildSupplierListFilters(companyId, moduleCode),
	);
	const [isSupplierDetailsModalOpen, setIsSupplierDetailsModalOpen] =
		useState(false);
	const [selectedSupplier, setSelectedSupplier] =
		useState<GetSuppliersResponse | null>(null);

	const excludedIds = useMemo(
		() => new Set(excludeSupplierIds.filter(Boolean)),
		[excludeSupplierIds],
	);

	const { register, handleSubmit, control, reset } =
		useForm<GetSuppliersRequest>({
			defaultValues: { ...DEFAULT_SUPPLIER_FILTER_VALUES },
		});

	const { GetSuppliers } = useSupplier({
		suppliersFilters: isOpen
			? {
					...filters,
					company_id: companyId,
					module_code: moduleCode,
					page_size: SELECT_SUPPLIER_PAGE_SIZE,
				}
			: undefined,
	});

	const constitutionType = useWatch({ control, name: "constitution_type" });
	const isLegalPerson =
		constitutionType === ConstitutionEnum.Legal.value.toString();
	const isNaturalPerson =
		constitutionType === ConstitutionEnum.Natural.value.toString();

	const registeredSuppliers = useMemo(() => {
		const suppliers = GetSuppliers.data?.data ?? [];
		if (excludedIds.size === 0) return suppliers;
		return suppliers.filter(
			(supplier) => !excludedIds.has(supplier.supplier_id),
		);
	}, [GetSuppliers.data?.data, excludedIds]);

	const totalRecords = GetSuppliers.data?.total ?? 0;
	const currentPage = filters.page_number ?? 1;

	const sessionKey = `${isOpen}:${companyId}:${moduleCode}`;
	const [prevSessionKey, setPrevSessionKey] = useState(sessionKey);
	if (sessionKey !== prevSessionKey) {
		setPrevSessionKey(sessionKey);
		setError("");
		setTempSelected(null);
		setTempSelectedMultiple([]);
		setFilters(buildSupplierListFilters(companyId, moduleCode));
	}

	const handleClearFilters = useCallback(() => {
		reset({ ...DEFAULT_SUPPLIER_FILTER_VALUES });
		setFilters(buildSupplierListFilters(companyId, moduleCode));
	}, [companyId, moduleCode, reset]);

	const handlePageChange = useCallback((page: number) => {
		setFilters((prev) => ({
			...prev,
			page_number: page,
		}));
	}, []);

	const handleFilterSuppliers = (data: GetSuppliersRequest) => {
		setFilters((prev) => ({
			...prev,
			...sanitizeSupplierFilterPayload(data),
		}));
	};

	const handleClose = () => {
		setError("");
		setTempSelected(null);
		setTempSelectedMultiple([]);
		reset({ ...DEFAULT_SUPPLIER_FILTER_VALUES });
		setFilters(buildSupplierListFilters(companyId, moduleCode));
		onClose();
	};

	const handleClearSelection = useCallback(() => {
		setError("");
		setTempSelected(null);
		setTempSelectedMultiple([]);
	}, []);

	const handleSelectSingle = useCallback((supplier: GetSuppliersResponse) => {
		setError("");
		setTempSelected(supplier);
	}, []);

	const handleToggleMultiple = useCallback((supplier: GetSuppliersResponse) => {
		setError("");
		setTempSelectedMultiple((prev) => {
			const exists = prev.some(
				(item) => item.supplier_id === supplier.supplier_id,
			);
			return exists
				? prev.filter((item) => item.supplier_id !== supplier.supplier_id)
				: [...prev, supplier];
		});
	}, []);

	const handleViewDetails = useCallback((supplier: GetSuppliersResponse) => {
		setSelectedSupplier(supplier);
		setIsSupplierDetailsModalOpen(true);
	}, []);

	const handleRowClick = useCallback(
		(row: GetSuppliersResponse) => {
			if (selectionType === "single") {
				handleSelectSingle(row);
			} else {
				handleToggleMultiple(row);
			}
		},
		[selectionType, handleSelectSingle, handleToggleMultiple],
	);

	const handleConfirm = () => {
		if (selectionType === "multiple") {
			if (tempSelectedMultiple.length === 0) {
				setError("Seleccione al menos un proveedor registrado.");
				return;
			}
			onSelect(tempSelectedMultiple);
			handleClose();
			return;
		}

		if (!tempSelected) {
			setError("Seleccione un proveedor registrado.");
			return;
		}

		onSelect([tempSelected]);
		handleClose();
	};

	const selectedIdSet = useMemo(() => {
		if (selectionType === "single") {
			return new Set(tempSelected ? [tempSelected.supplier_id] : []);
		}
		return new Set(tempSelectedMultiple.map((item) => item.supplier_id));
	}, [selectionType, tempSelected, tempSelectedMultiple]);

	const columns = useMemo(
		() =>
			buildSupplierColumns({
				selectionType,
				selectedIds: selectedIdSet,
				onSelectSingle: handleSelectSingle,
				onToggleMultiple: handleToggleMultiple,
				onViewDetails: handleViewDetails,
			}),
		[
			selectionType,
			selectedIdSet,
			handleSelectSingle,
			handleToggleMultiple,
			handleViewDetails,
		],
	);

	const isLoadingSuppliers = GetSuppliers.isPending || GetSuppliers.isFetching;
	const selectedCount = selectedIdSet.size;
	const isConfirmDisabled =
		isLoadingSuppliers ||
		registeredSuppliers.length === 0 ||
		selectedCount === 0;

	return (
		<>
			<Modal
				isOpen={isOpen}
				onClose={handleClose}
				variant="default"
				size="6xl"
				title={title ?? "Seleccionar proveedor"}
				description={
					description ?? getDefaultSupplierModalDescription(selectionType)
				}
				panelClassName="flex max-h-[calc(100dvh-2rem)] min-w-0 flex-col overflow-hidden"
				contentClassName="flex min-h-0 flex-1 flex-col overflow-hidden"
			>
				<div className="-mx-6 mb-4 shrink-0 border-t border-slate-200 dark:border-neutral-600" />

				<div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden">
					{error ? (
						<p className="m-0 shrink-0 text-sm text-red-500 dark:text-red-400">
							{error}
						</p>
					) : null}

					<form
						onSubmit={handleSubmit(handleFilterSuppliers)}
						className="grid shrink-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5 items-end"
					>
						<Controller
							name="constitution_type"
							control={control}
							render={({ field }) => (
								<Dropdown
									label="Tipo de constitución"
									placeholder="Seleccione..."
									appearance="dark"
									options={ConstitutionOptions ?? []}
									value={field.value ?? null}
									onChange={(value) => {
										const parsed = !isValidateValue(value)
											? undefined
											: Number(value);
										field.onChange(
											parsed === -1 || Number.isNaN(parsed)
												? undefined
												: parsed,
										);
									}}
									className={dropdownClassName}
									labelClassName={labelClassName}
									valueClassName={labelClassName}
								/>
							)}
						/>

						<InputText
							label="Nombre o razón social"
							placeholder="Ej. DIMAC o Razón social"
							className={inputClassName}
							labelClassName={labelClassName}
							{...register("commercial_name")}
						/>

						<InputText
							label="Identificación"
							placeholder="Ej. J0310000000001"
							className={inputClassName}
							labelClassName={labelClassName}
							{...register("identification_number", {
								setValueAs: (value: string) =>
									value
										? value.toString().replace(/-/g, "").toUpperCase()
										: "",
								onChange: (evt) => {
									if (isLegalPerson) {
										evt.target.value = formatRuc(evt.target.value);
									} else if (isNaturalPerson) {
										evt.target.value = formatIdentificationNumber(
											evt.target.value,
										);
									}
								},
							})}
						/>

						<FilterActions
							onClear={handleClearFilters}
							shortcutsDisabled={!isOpen || isSupplierDetailsModalOpen}
						/>
					</form>

					<ScrollArea contentClassName="pb-2">
						<DataTable
							isLoading={isLoadingSuppliers}
							loadingTitle="Cargando proveedores..."
							title={tableTitle}
							data={registeredSuppliers}
							columns={columns}
							enableRowHover
							enableSelectBorder={selectionType === "single"}
							selectedRowKey={
								selectionType === "single"
									? (tempSelected?.supplier_id ?? null)
									: null
							}
							getRowKey={(row) => row.supplier_id}
							onRowClick={handleRowClick}
							toolbarEnd={
								selectedCount > 0 ? (
									<div className="flex items-center gap-2">
										<Badges
											color="info"
											label={`${selectedCount} ${
												selectedCount === 1
													? "seleccionado"
													: "seleccionados"
											}`}
										/>
										<Button
											type="button"
											size="small"
											icon={<X size={14} />}
											label="Quitar"
											onClick={handleClearSelection}
											className="rounded-md! bg-rose-500! text-xs! text-white! hover:bg-rose-600!"
										/>
									</div>
								) : null
							}
							pagination={
								<Pagination
									currentPage={currentPage}
									pageSize={SELECT_SUPPLIER_PAGE_SIZE}
									totalRecords={totalRecords}
									onPageChange={handlePageChange}
									disabled={GetSuppliers.isFetching}
								/>
							}
						/>
					</ScrollArea>

					<div className="flex shrink-0 flex-col-reverse gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end sm:gap-4 dark:border-slate-700">
						<Button
							type="button"
							size="giant"
							label="Cancelar"
							className={`${secondaryButtonClassName} w-full! sm:w-auto!`}
							onClick={handleClose}
						/>
						<Button
							type="button"
							size="giant"
							label={
								selectedCount > 0
									? `${confirmLabel ?? "Agregar a la lista"} (${selectedCount})`
									: (confirmLabel ?? "Agregar a la lista")
							}
							disabled={isConfirmDisabled}
							className={`${primaryButtonClassName} w-full! sm:w-auto!`}
							onClick={handleConfirm}
						/>
					</div>
				</div>
			</Modal>

			<SupplierDetailsModal
				isOpen={isSupplierDetailsModalOpen}
				onClose={() => setIsSupplierDetailsModalOpen(false)}
				selectedSupplier={selectedSupplier}
			/>
		</>
	);
}
