import { Badges } from "@alpac/design-system";
import { AlertTriangle } from "lucide-react";
import type { AdditionalDataDocumentNumber } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/access-control/get-access-control-detail";
import type { ConsolidatedSiblingDetail } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/operational-orders/get-operational-order-detail-response";
import { sectionTitleClassName } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/ongoing-operations/utils/styles";
import { getOperationalOrderStatusLabel } from "@app/modules/warehouse/domain/enums/warehouse-managua/operational-order-status.enum";

type ConsolidatedInformationSectionProps = {
	isConsolidated: boolean | null | undefined;
	documentNumbers: AdditionalDataDocumentNumber[];
	consolidatedGroup?: ConsolidatedSiblingDetail[] | null;
};

export function ConsolidatedInformationSection({
	isConsolidated,
	documentNumbers,
	consolidatedGroup,
}: ConsolidatedInformationSectionProps) {
	const hasDocuments = documentNumbers.length > 0;
	const hasSiblings = (consolidatedGroup?.length ?? 0) > 0;
	if (!hasDocuments && isConsolidated == null && !hasSiblings) return null;

	return (
		<div className="mt-1 flex flex-col gap-3">
			<h4 className={sectionTitleClassName}>Información del consolidado</h4>
			
			{hasSiblings && (
				<>
					<h5 className="text-xs font-bold tracking-wider text-slate-500 dark:text-slate-200 border-b border-slate-200 dark:border-neutral-600 pb-1">
						Documentos del consolidado ({consolidatedGroup!.length})
					</h5>
					<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
						{consolidatedGroup!.map((sibling, idx) => (
							<div
								key={sibling.operation_order_id || idx}
								className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 p-3 flex flex-col gap-2"
							>
								<div className="flex items-center justify-between gap-2">
									<span className="font-semibold text-sm text-slate-800 dark:text-slate-100 truncate">
										{sibling.document_number || "—"}
									</span>
									{sibling.is_alerted && (
										<AlertTriangle
											size={14}
											className="text-amber-500 animate-pulse shrink-0"
											aria-label="Alerta"
										/>
									)}
								</div>
								{sibling.status != null && (
									<Badges
										label={getOperationalOrderStatusLabel(sibling.status)}
										color="transparent"
										className="bg-amber-100 text-amber-800 border border-amber-200 dark:bg-amber-900/40 dark:text-amber-200 dark:border-amber-800 w-fit! px-2.5! py-0.5! text-xs font-semibold"
									/>
								)}
							</div>
						))}
					</div>
				</>
			)}
		</div>
	);
}