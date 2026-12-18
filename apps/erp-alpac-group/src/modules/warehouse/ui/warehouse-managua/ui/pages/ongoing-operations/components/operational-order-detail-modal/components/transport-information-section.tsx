import { FileText, Package, Ship, Truck, User } from "lucide-react";
import { DetailField } from "@app/shared/components/detail-field/detail-field";
import type { ReceptionTransportEntranceDto } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/access-control/get-access-control-detail";
import { sectionTitleClassName } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/ongoing-operations/utils/styles";
import { resolveTransportUnitLabel } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/ongoing-operations/components/operational-order-detail-modal/utils/operational-order-detail.utils";
import { Badges } from "@alpac/design-system";
import { normalizeTransportUnitValue } from "@app/modules/warehouse/domain/enums/warehouse-managua/transport-unit";

type TransportInformationSectionProps = {
	transportInfo: ReceptionTransportEntranceDto;
	containerNumber?: string | null;
};

export function TransportInformationSection({
	transportInfo,
	containerNumber,
}: TransportInformationSectionProps) {
	const unit = normalizeTransportUnitValue(transportInfo.transport_unit);
	const showContainer = unit === 1 || unit === 3;
	const gridColsClass = showContainer ? "lg:grid-cols-3" : "lg:grid-cols-2";

	return (
		<section className="flex flex-col gap-3">
			<h4 className={`${sectionTitleClassName} flex items-center gap-2`}>
				<span>Vehículo y conductor</span>
				<Badges
					label={resolveTransportUnitLabel(transportInfo.transport_unit)}
					color="transparent"
					className="bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 px-2.5! py-0.5! text-xs font-semibold"
				/>
			</h4>

			{/* Encabezados de columnas */}
			<div className={`grid grid-cols-1 ${gridColsClass} gap-4 border-b border-slate-300 dark:border-slate-600 pb-2 lg:divide-x lg:divide-slate-200 dark:lg:divide-slate-700`}>
				<span className="text-xs font-bold tracking-wider text-slate-500 dark:text-slate-200 lg:pr-4">
					Vehículo
				</span>
				{showContainer && (
					<span className="text-xs font-bold tracking-wider text-slate-500 dark:text-slate-200 lg:px-4">
						Contenedor
					</span>
				)}
				<span className="text-xs font-bold tracking-wider text-slate-500 dark:text-slate-200 lg:pl-4">
					Conductor
				</span>
			</div>

			{/* Fila de datos */}
			<div className={`grid grid-cols-1 ${gridColsClass} gap-4 py-3 lg:divide-x lg:divide-slate-200 dark:lg:divide-slate-700`}>
				{/* Columna Vehículo */}
				<div className="flex flex-col gap-2 lg:pr-4">
					<DetailField
						label="Placa"
						value={
							transportInfo.vehicle_plate_number ? (
								<span className="font-semibold tracking-wider text-slate-800 dark:text-slate-100">
									{transportInfo.vehicle_plate_number}
								</span>
							) : (
								"—"
							)
						}
						icon={<Truck size={18} />}
					/>
					<DetailField
						label="Chasis"
						value={transportInfo.vehicle_chassis_number || "—"}
						icon={<Truck size={18} />}
					/>
				</div>

				{/* Columna Contenedor */}
				{showContainer && (
					<div className="flex flex-col gap-2 lg:px-4">
						{containerNumber ? (
							<DetailField
								label="Número"
								value={containerNumber}
								icon={<Package size={18} />}
							/>
						) : null}
						{transportInfo.container_plate_number ? (
							<DetailField
								label="Placa"
								value={transportInfo.container_plate_number}
								icon={<Package size={18} />}
							/>
						) : null}
						{transportInfo.container_chassis_number ? (
							<DetailField
								label="Chasis"
								value={transportInfo.container_chassis_number}
								icon={<Package size={18} />}
							/>
						) : null}
					</div>
				)}

				{/* Columna Conductor */}
				<div className="flex flex-col gap-2 lg:pl-4">
					<DetailField
						label="Nombre"
						value={transportInfo.driver_name || "—"}
						icon={<User size={18} />}
					/>
					<DetailField
						label="Licencia"
						value={transportInfo.driver_license || "—"}
						icon={<FileText size={18} />}
					/>
					<DetailField
						label="Empresa transportista"
						value={transportInfo.transport_company || "—"}
						icon={<Ship size={18} />}
					/>
				</div>
			</div>
		</section>
	);
}