import { AlertTriangle, ExternalLink, FileText } from "lucide-react";
import type { ConsolidatedSiblingDetail } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/operational-orders/get-operational-order-detail-response";
import { sectionTitleClassName } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/ongoing-operations/utils/styles";
import { getOperationalOrderStatusLabel, OperationalOrderStatusEnum } from "@app/modules/warehouse/domain/enums/warehouse-managua/operational-order-status.enum";

type ConsolidatedInformationSectionProps = {
	consolidatedGroup?: ConsolidatedSiblingDetail[] | null;
	onSelectSibling?: (orderId: string) => void;
};

const STATUS_ICON_CLASS_NAMES: Record<string, string> = {
	[OperationalOrderStatusEnum.Completed.textValue]:
		"bg-teal-500/15 border border-teal-400/30 text-teal-300",
	[OperationalOrderStatusEnum.PendingDocument.textValue]:
		"bg-slate-400/15 border border-slate-400/30 text-slate-300",
	[OperationalOrderStatusEnum.Assignment.textValue]:
		"bg-indigo-500/20 border border-indigo-400/35 text-indigo-300",
};

const STATUS_PILL_CLASS_NAMES: Record<string, string> = {
	[OperationalOrderStatusEnum.Completed.textValue]:
		"bg-teal-500/12 border border-teal-400/30 text-teal-300",
	[OperationalOrderStatusEnum.PendingDocument.textValue]:
		"bg-slate-400/12 border border-slate-400/30 text-slate-300",
	[OperationalOrderStatusEnum.Assignment.textValue]:
		"bg-indigo-500/15 border border-indigo-400/35 text-indigo-300",
};

function getStatusIconClass(status: string | null | undefined): string {
	if (!status) return "bg-slate-400/15 border border-slate-400/30 text-slate-300";
	return STATUS_ICON_CLASS_NAMES[status] ?? "bg-slate-400/15 border border-slate-400/30 text-slate-300";
}

function getStatusPillClass(status: string | null | undefined): string {
	if (!status) return "bg-slate-400/12 border border-slate-400/30 text-slate-300";
	return STATUS_PILL_CLASS_NAMES[status] ?? "bg-slate-400/12 border border-slate-400/30 text-slate-300";
}

export function ConsolidatedInformationSection({
	consolidatedGroup,
	onSelectSibling,
}: ConsolidatedInformationSectionProps) {
	const hasSiblings = (consolidatedGroup?.length ?? 0) > 0;
	if (!hasSiblings) return null;

	return (
		<div className="mt-1 flex flex-col gap-3">
			<h4 className={sectionTitleClassName}>Información del consolidado</h4>

			<div className="max-h-[140px] overflow-y-auto overflow-x-hidden pr-1 scrollbar-dashboard">
				<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
						{consolidatedGroup!.map((sibling, idx) => (
							<button
								type="button"
								key={sibling.operation_order_id || idx}
								onClick={() => {
									if (sibling.operation_order_id) {
										onSelectSibling?.(sibling.operation_order_id);
									}
								}}
								className="group w-full text-left rounded-[20px] border border-slate-200 dark:border-[#314158] bg-white dark:bg-[#232a38] p-3 grid grid-cols-3 items-center gap-2 transition-transform duration-150 active:scale-[0.985] hover:border-slate-300 dark:hover:border-slate-500/60 cursor-pointer"
							>
								<div className="col-span-2 flex flex-col gap-2 min-w-0">
									<div className="flex items-start justify-between gap-2">
										<div className="flex items-center gap-2.5 min-w-0">
											<div className={`size-8 rounded-lg flex items-center justify-center shrink-0 ${getStatusIconClass(sibling.status)}`}>
												<FileText size={15} />
											</div>
											<div className="min-w-0">
												<p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-400">
													Documento
												</p>
												<p className="font-semibold text-xs text-slate-800 dark:text-slate-100 truncate">
													{sibling.document_number || "—"}
												</p>
											</div>
										</div>
										{sibling.is_alerted && (
											<AlertTriangle
												size={14}
												className="text-amber-500 animate-pulse shrink-0 mt-0.5"
												aria-label="Alerta"
											/>
										)}
									</div>

									<div>
										{sibling.status != null ? (
											<span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${getStatusPillClass(sibling.status)}`}>
												{getOperationalOrderStatusLabel(sibling.status)}
											</span>
										) : (
											<span className="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold bg-slate-400/12 border border-slate-400/30 text-slate-300">
												—
											</span>
										)}
									</div>
								</div>

								<div className="col-span-1 flex items-center justify-end gap-1.5">
									<span className="text-sm font-medium text-blue-600 dark:text-blue-400">
										Abrir
									</span>
									<ExternalLink size={15} className="text-blue-600 dark:text-blue-400 transition-transform group-active:translate-x-0.5" />
								</div>
							</button>
						))}
				</div>
			</div>
		</div>
	);
}