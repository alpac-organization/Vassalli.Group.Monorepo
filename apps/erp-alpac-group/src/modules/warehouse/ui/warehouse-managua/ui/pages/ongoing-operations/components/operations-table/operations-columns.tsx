import { Badges, type TableColumn } from "@alpac/design-system";
import type { OperationalOrderListItem } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/operational-orders/get-operational-orders-response";
import { getOperationalOrderStatusLabel, OperationalOrderStatusEnum } from "@app/modules/warehouse/domain/enums/warehouse-managua/operational-order-status.enum";
import { TransportDocuments, type TransportDocumentType } from "@app/core/enums/document.enum";
import type { GetOperationsColumnsProps } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/ongoing-operations/components/operations-table/operation-columns.types";
import { AlertTriangle, Eye, Layers } from "lucide-react";

// Traducción de billing_mode (DucaBillingMode)
const BILLING_MODE_LABELS: Record<string, string> = {
	ByAgency: "Por Agencia",
	PerClient: "Por Cliente",
};

export function translateBillingMode(value: string | null | undefined): string {
	if (!value) return "—";
	return BILLING_MODE_LABELS[value] ?? value;
}

// 4 colores por grupo de recepción (ciclo por hash del reception_code)
const CONSOLIDATED_GROUP_COLORS = [
	"bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/40 dark:text-blue-300 dark:border-blue-800",
	"bg-violet-100 text-violet-700 border-violet-200 dark:bg-violet-900/40 dark:text-violet-300 dark:border-violet-800",
	"bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-300 dark:border-emerald-800",
	"bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/40 dark:text-amber-300 dark:border-amber-800",
];

function getConsolidatedGroupColor(receptionCode: string | null | undefined): string {
	if (!receptionCode) return CONSOLIDATED_GROUP_COLORS[0];
	let hash = 0;
	for (let i = 0; i < receptionCode.length; i++) {
		hash = (hash * 31 + receptionCode.charCodeAt(i)) >>> 0;
	}
	return CONSOLIDATED_GROUP_COLORS[hash % CONSOLIDATED_GROUP_COLORS.length];
}

const STATUS_BADGE_CLASS_NAMES: Record<string, string> = {
	[OperationalOrderStatusEnum.Completed.textValue]:
		"bg-teal-100 text-teal-800 border border-teal-200 dark:bg-teal-900/40 dark:text-teal-200 dark:border-teal-800 px-2.5! py-0.5! text-xs font-semibold",
	[OperationalOrderStatusEnum.PendingDocument.textValue]:
		"bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 px-2.5! py-0.5! text-xs font-semibold",
	[OperationalOrderStatusEnum.Assignment.textValue]:
		"bg-indigo-100 text-indigo-800 border border-indigo-200 dark:bg-indigo-900/40 dark:text-indigo-200 dark:border-indigo-800 px-2.5! py-0.5! text-xs font-semibold",
};

function getStatusBadgeClassName(status: string | null | undefined): string {
	if (!status) return "bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 px-2.5! py-0.5! text-xs font-semibold";
	return (
		STATUS_BADGE_CLASS_NAMES[status] ??
		"bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 px-2.5! py-0.5! text-xs font-semibold"
	);
}

export function getOperationsColumns({ onViewDetail }: GetOperationsColumnsProps): TableColumn<OperationalOrderListItem>[] {

	return [
		{
			key: "reception_code",
			label: "Código Recepción",
			render: (row) => (
				<span className="font-semibold text-slate-800 dark:text-slate-100">
					{row.reception_code || "—"}
				</span>
			),
		},
		{
			key: "po_code",
			label: "Código OP",
			render: (row) => (
				<div className="flex flex-col gap-1">
					{row.is_consolidated && (
						<span
							className={`inline-flex items-center gap-1 w-fit px-1.5 py-0.5 rounded text-[10px] font-semibold border ${getConsolidatedGroupColor(row.reception_code)}`}
							title="Pertenece a un grupo de documentos de la misma recepción"
						>
							<Layers size={10} />
							Consolidado
						</span>
					)}
					<span className="font-semibold text-slate-800 dark:text-slate-100">
						{row.po_code}
					</span>
				</div>
			),
		},
		{
			key: "document_number",
			label: "Número Documento",
			render: (row) => row.document_number || "—",
		},
		{
			key: "document_type",
			label: "Tipo Documento",
			render: (row) => {
				const documentType = row?.document_type;
				const label =
					documentType
						? (TransportDocuments[documentType as TransportDocumentType]?.label ?? "—")
						: "—";
				return (
					<div className="flex items-center gap-1.5">
						<span>{label}</span>
						{row.is_alerted && (
							<AlertTriangle
								size={14}
								className="text-amber-500 animate-pulse"
								aria-label="Alerta"
							/>
						)}
					</div>
				);
			},
		},
		{
			key: "status",
			label: "Estado",
			render: (row) => (
				<Badges
					label={getOperationalOrderStatusLabel(row.status)}
					color="transparent"
					className={getStatusBadgeClassName(row.status)}
				/>
			),
		},
		{
			key: "consignees_count",
			label: "Consignatarios",
			render: (row) => row.consignees_count ?? "—",
		},
		{
			key: "billing_mode",
			label: "Modo Facturación",
			render: (row) => {
				if (!row.billing_mode) return "—";
				return (
					<Badges
						label={translateBillingMode(row.billing_mode)}
						color="transparent"
						className="bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 px-2.5! py-0.5! text-xs font-semibold"
					/>
				);
			},
		},
		{
			key: "actions",
			label: "Acciones",
			render: (row) => (
				<button
					type="button"
					onClick={() => onViewDetail?.(row)}
					className="inline-flex items-center justify-center rounded-md w-9 h-9 border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-200"
					aria-label="Ver detalle"
					title="Ver detalle"
				>
					<Eye size={16} />
				</button>
			),
		},
	];
}