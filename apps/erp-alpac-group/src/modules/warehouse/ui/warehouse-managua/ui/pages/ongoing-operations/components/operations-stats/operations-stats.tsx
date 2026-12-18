import { MetricCard } from "@alpac/design-system";
import { FileClock } from "lucide-react";
import { formatNumber } from "@app/shared/utils/string.utils";

type OperationsStatsProps = {
	pendingDocuments: number;
};

export function OperationsStats({ pendingDocuments }: OperationsStatsProps) {
	return (
		<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-4">
			<MetricCard
				title="Documentos pendientes"
				value={formatNumber(String(pendingDocuments ?? 0))}
				icon={<FileClock size={24} />}
				themeClass="bg-amber-500 text-white"
			/>
		</div>
	);
}
