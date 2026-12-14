import {
	Checkbox,
	ContextMenu,
	RadioButton,
	type TableColumn,
} from "@alpac/design-system";

import type { GetSuppliersRequest } from "@app/modules/purchasing/domain/ApiContract/Requests/supplier/get-suppliers-request";
import type { GetSuppliersResponse } from "@app/modules/purchasing/domain/ApiContract/Responses/supplier/get-suppliers-response";
import type { SupplierSelectionType } from "./select-supplier-modal.types";

export const SELECT_SUPPLIER_PAGE_SIZE = 5;

const contextMenuButton =
	"rounded-md! w-10! bg-transparent! border dark:border-slate-600! dark:hover:border-neutral-600!";

export type SupplierFilterFormValues = Pick<
	GetSuppliersRequest,
	"identification_number" | "constitution_type" | "commercial_name"
>;

export const DEFAULT_SUPPLIER_FILTER_VALUES: SupplierFilterFormValues = {
	identification_number: "",
	constitution_type: undefined,
	commercial_name: "",
};

export function buildSupplierListFilters(
	companyId: string,
	moduleCode: string,
	overrides?: Partial<GetSuppliersRequest>,
): GetSuppliersRequest {
	return {
		company_id: companyId,
		module_code: moduleCode,
		page_number: 1,
		page_size: SELECT_SUPPLIER_PAGE_SIZE,
		...overrides,
	};
}

export function sanitizeSupplierFilterPayload(
	data: GetSuppliersRequest,
): Partial<GetSuppliersRequest> {
	const identification = data?.identification_number?.trim() || undefined;
	const commercialName = data?.commercial_name?.trim() || undefined;
	const parsedConstitution =
		data.constitution_type === undefined ||
		data.constitution_type === null ||
		Number(data.constitution_type) === -1
			? undefined
			: Number(data.constitution_type);

	return {
		page_number: 1,
		identification_number: identification,
		commercial_name: commercialName,
		constitution_type: parsedConstitution?.toString(),
	};
}

export function getDefaultSupplierModalDescription(
	selectionType: SupplierSelectionType,
): string {
	return selectionType === "multiple"
		? "Busca y selecciona uno o más proveedores registrados."
		: "Busca y selecciona un proveedor registrado.";
}

export interface BuildSupplierColumnsParams {
	selectionType: SupplierSelectionType;
	selectedIds: Set<string>;
	onSelectSingle: (supplier: GetSuppliersResponse) => void;
	onToggleMultiple: (supplier: GetSuppliersResponse) => void;
	onViewDetails: (supplier: GetSuppliersResponse) => void;
}

export function buildSupplierColumns({
	selectionType,
	selectedIds,
	onSelectSingle,
	onToggleMultiple,
	onViewDetails,
}: BuildSupplierColumnsParams): TableColumn<GetSuppliersResponse>[] {
	return [
		{
			key: "select",
			label: "",
			render: (row) => {
				const isChecked = selectedIds.has(row.supplier_id);

				return (
					<div onClick={(event) => event.stopPropagation()}>
						{selectionType === "single" ? (
							<RadioButton
								name="select-supplier-single"
								checked={isChecked}
								onChange={() => onSelectSingle(row)}
								aria-label={`Seleccionar ${row?.supplier_legal_name ?? ""}`}
							/>
						) : (
							<Checkbox
								name="select-supplier-multiple"
								checked={isChecked}
								onChange={() => onToggleMultiple(row)}
								aria-label={`Seleccionar ${row?.supplier_legal_name ?? ""}`}
							/>
						)}
					</div>
				);
			},
		},
		{
			key: "supplier_legal_name",
			label: "Razón Social / Nombre Comercial",
			render: (row) => {
				const legal = row?.supplier_legal_name ?? "—";
				const comm = row?.commercial_name?.trim();
				return (
					<div className="flex flex-col">
						<span className="font-medium text-slate-900 dark:text-white">
							{legal}
						</span>
						{comm ? (
							<span className="text-xs text-slate-500 dark:text-slate-400">
								{comm}
							</span>
						) : null}
					</div>
				);
			},
		},
		{ key: "identification_type", label: "Tipo de Identificación" },
		{ key: "identification_number", label: "Número de Identificación" },
		{ key: "constitution_type", label: "Tipo de Constitución" },
		{
			key: "actions",
			label: "Acciones",
			render: (row) => (
				<div onClick={(event) => event.stopPropagation()}>
					<ContextMenu
						items={[
							{
								label: "Ver detalle",
								onClick: () => onViewDetails(row),
							},
						]}
						triggerClassName={contextMenuButton}
					/>
				</div>
			),
		},
	];
}
