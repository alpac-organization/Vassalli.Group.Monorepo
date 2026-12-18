import { useState } from "react";
import { Checkbox, Dropdown, InputText } from "@alpac/design-system";
import {
	inputClassName,
	labelClassName,
} from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/ongoing-operations/utils/styles";
import type { OngoingOperationsFilters } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/ongoing-operations/types/ongoing-operations.types";
import { OperationalOrderStatusOptions } from "@app/modules/warehouse/domain/enums/warehouse-managua/operational-order-status.enum";
import { FilterActions } from "@app/shared/components/filters/filter-actions/filter-actions";
import { TransportDocumentTypeOptions } from "@app/core/enums/document.enum";

interface OperationsFiltersProps {
	onApply: (filters: OngoingOperationsFilters) => void;
	onClear: () => void;
}

export function OperationsFilters({ onApply, onClear }: OperationsFiltersProps) {
	const [code, setCode] = useState("");
	const [receptionCode, setReceptionCode] = useState("");
	const [documentNumber, setDocumentNumber] = useState("");
	const [documentType, setDocumentType] = useState<string>("");
	const [status, setStatus] = useState<string>("");
	const [isAlerted, setIsAlerted] = useState(false);

	const pickValue = (value: unknown) =>
		typeof value === "object" && value !== null && "value" in value
			? String((value as { value: unknown }).value)
			: String(value ?? "");

	const buildFilters = (): OngoingOperationsFilters => ({
		code: code.trim(),
		customer_cif: "",
		document_number: documentNumber.trim(),
		reception_code: receptionCode.trim(),
		document_type: documentType,
		status: (status as OngoingOperationsFilters["status"]) || "",
		is_alerted: isAlerted,
	});

	const handleSearch = () => {
		onApply(buildFilters());
	};

	const handleReset = () => {
		setCode("");
		setReceptionCode("");
		setDocumentNumber("");
		setDocumentType("");
		setStatus("");
		setIsAlerted(false);
		onClear();
	};

	return (
		<div className="flex flex-col gap-4">
			<div className="flex justify-between items-center">
				<div className="flex flex-col justify-center gap-2">
					<h3 className="p-0! m-0!">Filtros</h3>
					<small className="text-gray-500 dark:text-gray-300 text-[12px] sm:text-sm leading-snug">
						Filtra por recepción, OP, documento, estado o alerta.
					</small>
				</div>
			</div>

			<form
				onSubmit={(e) => {
					e.preventDefault();
					handleSearch();
				}}
				className="flex flex-wrap gap-4 items-end"
			>
				<div className="flex flex-col min-w-0 w-full sm:w-[200px]">
					<InputText
						label="Código Recepción"
						labelClassName={labelClassName}
						placeholder="Ej. R-02"
						value={receptionCode}
						onChange={(e) => setReceptionCode(e.target.value)}
						className={inputClassName}
					/>
				</div>

				<div className="flex flex-col min-w-0 w-full sm:w-[220px]">
					<InputText
						label="Código OP"
						labelClassName={labelClassName}
						placeholder="Ej. ALP-MGA-OP-15"
						value={code}
						onChange={(e) => setCode(e.target.value)}
						className={inputClassName}
					/>
				</div>

				<div className="flex flex-col min-w-0 w-full sm:w-[240px]">
					<InputText
						label="Número Documento"
						labelClassName={labelClassName}
						placeholder="Ej. DUCA-2026-000123"
						value={documentNumber}
						onChange={(e) => setDocumentNumber(e.target.value)}
						className={inputClassName}
					/>
				</div>

				<div className="flex flex-col min-w-0 w-full sm:w-[200px]">
					<Dropdown
						appearance="dark"
						label="Tipo Documento"
						placeholder="Todos"
						options={TransportDocumentTypeOptions}
						value={documentType || undefined}
						onChange={(value) => setDocumentType(pickValue(value))}
						labelClassName={labelClassName}
						className={`${inputClassName} h-[42px]! sm:h-[46px]!`}
					/>
				</div>

				<div className="flex flex-col min-w-0 w-full sm:w-[200px]">
					<Dropdown
						appearance="dark"
						label="Estado"
						placeholder="Todos"
						options={OperationalOrderStatusOptions}
						value={status || undefined}
						onChange={(value) => setStatus(pickValue(value))}
						labelClassName={labelClassName}
						className={`${inputClassName} h-[42px]! sm:h-[46px]!`}
					/>
				</div>

				<div className="flex flex-col min-w-0 w-full sm:w-[120px]">
					<span className={labelClassName}>Alertado</span>
					<div className="h-[42px] sm:h-[46px] flex items-center">
						<Checkbox
							checked={isAlerted}
							onChange={(e) => setIsAlerted(e.target.checked)}
							className="scale-125 origin-left"
						/>
					</div>
				</div>

				<FilterActions onApply={handleSearch} onClear={handleReset} />
			</form>
		</div>
	);
}