import { Badges } from "@alpac/design-system";
import {
	FileSpreadsheet,
	FileText,
	Info,
	Package,
	Scale,
	Ship,
	Truck,
} from "lucide-react";
import { DetailField } from "@app/shared/components/detail-field/detail-field";
import type { GetOperationalOrderDetailResponse } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/operational-orders/get-operational-order-detail-response";
import { resolveDocumentTypeLabel } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/access-control/components/movements-queue/components/movement-detail-modal/utils/resolveStatus";
import { sectionTitleClassName } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/ongoing-operations/utils/styles";
import { formatOptionalNumber } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/ongoing-operations/components/operational-order-detail-modal/utils/operational-order-detail.utils";
import { AlertedMerchandiseBadge } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/ongoing-operations/components/operational-order-detail-modal/components/alerted-merchandise-badge";
import { translateBillingMode } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/ongoing-operations/components/operations-table/operations-columns";

type GeneralInformationSectionProps = {
	detail: GetOperationalOrderDetailResponse;
};

export function GeneralInformationSection({
	detail,
}: GeneralInformationSectionProps) {
	const isAlerted = Boolean(detail.is_alerted);

	return (
		<section className="relative flex flex-col gap-3">
			{isAlerted ? <AlertedMerchandiseBadge /> : null}
			<h4
				className={`${sectionTitleClassName} flex items-center gap-2 ${
					isAlerted ? "pr-40 sm:pr-50" : ""
				}`}
			>
				<span>Información general</span>
				{detail.document_type != null && (
					<Badges
						label={resolveDocumentTypeLabel(detail.document_type) || "—"}
						color="transparent"
						className="bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 px-2.5! py-0.5! text-xs font-semibold"
					/>
				)}
			</h4>
			<div className="grid grid-cols-1 p-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
				<DetailField
					label="Código PO"
					value={
						<span className="font-semibold text-slate-800 dark:text-slate-100">
							{detail.po_code || "—"}
						</span>
					}
					icon={<FileSpreadsheet size={18} />}
				/>
				<DetailField
					label="No. Documento"
					value={detail.document_number || "—"}
					icon={<FileText size={18} />}
				/>
				<DetailField
					label="Naviera / Compañía de envío"
					value={detail.shipping_company || "—"}
					icon={<Ship size={18} />}
				/>
				<DetailField
					label="Remitente"
					value={detail.sender || "—"}
					icon={<Truck size={18} />}
				/>
				<DetailField
					label="Descripción"
					value={detail.description || "—"}
					icon={<Info size={18} />}
					containerClass={
						detail.description?.length && detail.description?.length > 80
							? "col-span-3"
							: ""
					}
				/>
			</div>

			<h4 className={sectionTitleClassName}>Totales</h4>
			<div className="grid grid-cols-1 p-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
				<DetailField
					label="Cantidad de Bultos"
					value={formatOptionalNumber(detail.total_packages_count, "bultos")}
					icon={<Package size={18} />}
				/>
				<DetailField
					label="Peso Total"
					value={formatOptionalNumber(detail.total_weight, "kg")}
					icon={<Scale size={18} />}
				/>
			</div>

			{/* Resumen de operación */}
			<div className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 px-3 py-2">
				<span className="text-xs font-bold tracking-wider text-slate-500 dark:text-slate-200">
					Operación:
				</span>
				<Badges
					label={`Agencia: ${detail.agency_name || detail.agency_id || "—"}`}
					color="transparent"
					className="bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 px-2.5! py-0.5! text-xs font-semibold"
				/>
				<Badges
					label={`En tránsito: ${detail.is_in_transit ? "Sí" : "No"}`}
					color="transparent"
					className="bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 px-2.5! py-0.5! text-xs font-semibold"
				/>
				<Badges
					label={`Facturación: ${detail.billing_mode ? translateBillingMode(detail.billing_mode) : "—"}`}
					color="transparent"
					className="bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 px-2.5! py-0.5! text-xs font-semibold"
				/>
				<Badges
					label={`Consolidado: ${detail.is_consolidated ? "Sí" : "No"}`}
					color="transparent"
					className="bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 px-2.5! py-0.5! text-xs font-semibold"
				/>
			</div>

			{/* Consignatarios y mercadería */}
			<h4 className={sectionTitleClassName}>
				Consignatarios y mercadería{" "}
				<span className="font-normal text-slate-400 dark:text-slate-500">
					({detail.consignees?.length ?? detail.consignees_count ?? 0} clientes)
				</span>
			</h4>

			{(!detail.consignees || detail.consignees.length === 0) && (
				<p className="text-sm text-slate-500 dark:text-slate-400 px-1">
					Sin consignatarios registrados.
				</p>
			)}

			{detail.consignees && detail.consignees.length > 0 && (
				<>
					{/* Encabezados de columnas (una sola vez) */}
					<div className="grid grid-cols-1 lg:grid-cols-2 gap-4 border-b border-slate-300 dark:border-slate-600 pb-2 lg:divide-x lg:divide-slate-200 dark:lg:divide-slate-700">
						<span className="text-xs font-bold tracking-wider text-slate-500 dark:text-slate-200 lg:pr-4">
							Clientes
						</span>
						<span className="text-xs font-bold tracking-wider text-slate-500 dark:text-slate-200 lg:pl-4">
							Mercaderías
						</span>
					</div>

					<div className="flex flex-col">
						{detail.consignees.map((consignee, ci) => (
							<div key={consignee.operational_order_consignee_id || ci}>
								{/* Fila por consignatario */}
								<div className="grid grid-cols-1 lg:grid-cols-2 gap-4 py-3 lg:divide-x lg:divide-slate-200 dark:lg:divide-slate-700">
									{/* Columna izquierda: Clientes (2 filas × 2 campos) */}
									<div className="grid grid-cols-2 gap-x-4 gap-y-2 lg:pr-4">
										<div className="flex flex-col">
											<span className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500">
												Nombre legal
											</span>
											<span className="text-sm text-slate-800 dark:text-slate-100">
												{consignee.customer?.legal_name ||
													consignee.customer_name ||
													"—"}
											</span>
										</div>
										<div className="flex flex-col">
											<span className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500">
												Cif
											</span>
											<span className="text-sm text-slate-800 dark:text-slate-100">
												{consignee.customer?.cif_code ||
													consignee.customer_cif ||
													"—"}
											</span>
										</div>
										<div className="flex flex-col">
											<span className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500">
												Nombre comercial
											</span>
											<span className="text-sm text-slate-800 dark:text-slate-100">
												{consignee.customer?.trade_name || "—"}
											</span>
										</div>
										<div className="flex flex-col">
											<span className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500">
												Tipo de cliente
											</span>
											<span className="text-sm text-slate-800 dark:text-slate-100">
												{consignee.customer?.customer_type || "—"}
											</span>
										</div>
									</div>

									{/* Columna derecha: Mercaderías */}
									<div className="flex flex-col gap-2 lg:pl-4">
										{(!consignee.merchandises ||
											consignee.merchandises.length === 0) && (
											<p className="text-sm text-slate-500 dark:text-slate-400">
												Sin mercaderías registradas.
											</p>
										)}
										{consignee.merchandises &&
											consignee.merchandises.length > 0 &&
											consignee.merchandises.map((m, mi) => (
												<div key={m.merchandise_id || mi} className="flex flex-col gap-1">
													<div className="grid grid-cols-5 gap-2 text-sm">
														<div className="flex flex-col">
															<span className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500">
																Nombre
															</span>
															<span className="text-slate-800 dark:text-slate-100">
																{m.merchandise_name || "—"}
															</span>
														</div>
														<div className="flex flex-col">
															<span className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500">
																Presentación
															</span>
															<span className="text-slate-800 dark:text-slate-100">
																{m.merchandise_presentation_name || "—"}
															</span>
														</div>
														<div className="flex flex-col">
															<span className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500">
																Cantidad
															</span>
															<span className="text-slate-800 dark:text-slate-100">
																{m.quantity ?? "—"}
															</span>
														</div>
														<div className="flex flex-col">
															<span className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500">
																Peso
															</span>
															<span className="text-slate-800 dark:text-slate-100">
																{formatOptionalNumber(m.weight, "kg")}
															</span>
														</div>
														<div className="flex flex-col">
															<span className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500">
																Bultos
															</span>
															<span className="text-slate-800 dark:text-slate-100">
																{formatOptionalNumber(m.package_count, "bultos")}
															</span>
														</div>
													</div>
													{m.merchandise_description && (
														<p className="text-xs text-slate-500 dark:text-slate-400 pl-1">
															{m.merchandise_description}
														</p>
													)}
													{mi < (consignee.merchandises?.length ?? 0) - 1 && (
														<hr className="border-t border-slate-200 dark:border-slate-700 my-1" />
													)}
												</div>
											))}
									</div>
								</div>

								{/* Separador grueso entre consignatarios */}
								{ci < (detail.consignees?.length ?? 0) - 1 && (
									<hr className="border-t-2 border-slate-300 dark:border-slate-600 my-2" />
								)}
							</div>
						))}
					</div>
				</>
			)}
		</section>
	);
}