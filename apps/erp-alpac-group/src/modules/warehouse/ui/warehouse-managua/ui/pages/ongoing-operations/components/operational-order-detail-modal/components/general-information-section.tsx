import { Badges, Dropdown, Modal, Button } from "@alpac/design-system";
import { Checkbox, InputText, Textarea } from "@alpac/design-system";
import {
	Building2,
	Check,
	FileSpreadsheet,
	FileText,
	Info,
	Layers,
	Package,
	Receipt,
	Scale,
	Ship,
	Truck,
} from "lucide-react";
import { DetailField } from "@app/shared/components/detail-field/detail-field";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useAgencies } from "@app/shared/hooks/useAgencies";
import { useCustomer } from "@app/modules/customer/ui/hooks/useCustomer";
import { warehouseHttpHandler } from "@app/core/adapters/axiosAdapter";
import { useQuery } from "@tanstack/react-query";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import type { GetOperationalOrderDetailResponse } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/operational-orders/get-operational-order-detail-response";
import { resolveDocumentTypeLabel } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/access-control/components/movements-queue/components/movement-detail-modal/utils/resolveStatus";
import { sectionTitleClassName } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/ongoing-operations/utils/styles";
import { formatOptionalNumber } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/ongoing-operations/components/operational-order-detail-modal/utils/operational-order-detail.utils";
import { AlertedMerchandiseBadge } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/ongoing-operations/components/operational-order-detail-modal/components/alerted-merchandise-badge";
import { translateBillingMode } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/ongoing-operations/components/operations-table/operations-columns";
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";

const BILLING_MODE_OPTIONS = [
	{ label: "Por Agencia", value: "ByAgency" },
	{ label: "Por Cliente", value: "PerClient" },
];

type GeneralInformationSectionProps = {
	detail: GetOperationalOrderDetailResponse;
	isEditing?: boolean;
	onCancel?: () => void;
	isSaving?: boolean;
	onDocumentNumberVisibilityChange?: (visible: boolean) => void;
	hidePoCode?: boolean;
	hideDescription?: boolean;
	hideAlertedBadge?: boolean;
	hideConsigneesSection?: boolean;
	onSave?: (values: {
		description?: string | null;
		document_number?: string | null;
		shipping_company?: string | null;
		sender?: string | null;
		is_alerted?: boolean | null;
		is_in_transit?: boolean | null;
		package_amount?: number | null;
		merchandise_weight?: number | null;
		agency_id?: string | null;
		billing_mode?: string | null;
		consignees?: Array<{ customer_id: string }>;
		remove_consignees?: string[];
		merchandises?: Array<{
			merchandise?: string | null;
			merchandise_description?: string | null;
			quantity?: number | null;
			weight?: number | null;
			package_count?: number | null;
			merchandise_id?: string | null;
			merchandise_presentation_id?: string | null;
			consignee_customer_id?: string | null;
		}>;
	}) => void;
};

export const GeneralInformationSection = forwardRef<
	{ save: () => void },
	GeneralInformationSectionProps
>(function GeneralInformationSection(
	{
		detail,
		isEditing = false,
		onSave,
		onDocumentNumberVisibilityChange,
		hidePoCode = false,
		hideDescription = false,
		hideAlertedBadge = false,
		hideConsigneesSection = false,
	},
	ref,
) {
	const { companyId, moduleCode } = useUserStore();

	const { GetCustomers } = useCustomer();
	const customersQuery = GetCustomers(
		companyId && moduleCode
			? {
					company_id: companyId,
					module_code: moduleCode,
					page_number: 1,
					page_size: 100,
				}
			: { company_id: "", module_code: "" },
		{ enabled: Boolean(companyId && moduleCode) },
	);
	const customers = customersQuery.data?.data ?? [];

	const merchandisesQuery = useQuery<any[], ApiErrorResponse>({
		queryKey: ["warehouse-merchandises", companyId, moduleCode],
		queryFn: () =>
			warehouseHttpHandler.get<any[]>(
				`/companies/${companyId}/modules/${moduleCode}/merchandises`,
			),
		enabled: Boolean(companyId && moduleCode),
		staleTime: 1000 * 60 * 5,
		refetchOnWindowFocus: false,
		retry: 1,
	});

	const products = merchandisesQuery.data ?? [];

	const [presentationsMap, setPresentationsMap] = useState<Record<string, any[]>>({});

	const loadPresentations = (merchandiseId: string) => {
		if (!companyId || !moduleCode || !merchandiseId) return;
		if (presentationsMap[merchandiseId]) return;
		warehouseHttpHandler
			.get<any[]>(
				`/companies/${companyId}/modules/${moduleCode}/merchandises/${merchandiseId}/presentations`,
			)
			.then((data) => {
				setPresentationsMap((prev) => ({ ...prev, [merchandiseId]: data ?? [] }));
			})
			.catch(() => {
				setPresentationsMap((prev) => ({ ...prev, [merchandiseId]: [] }));
			});
	};

	const { agencies, registerAgency } = useAgencies(
		companyId && moduleCode
			? {
					company_id: companyId,
					module_code: moduleCode,
					page_number: 1,
					page_size: 100,
				}
			: null,
		{ enabled: isEditing },
	);

	const [isCreateAgencyOpen, setIsCreateAgencyOpen] = useState(false);
	const [newAgencyName, setNewAgencyName] = useState("");
	const [isCreatingAgency, setIsCreatingAgency] = useState(false);
	const [createAgencyError, setCreateAgencyError] = useState<string | null>(null);

	const [removedConsigneeIds, setRemovedConsigneeIds] = useState<string[]>([]);

	// Modales de creación
	const [isCreateMerchandiseOpen, setIsCreateMerchandiseOpen] = useState(false);
	const [newMerchandiseName, setNewMerchandiseName] = useState("");
	const [newMerchandiseDescription, setNewMerchandiseDescription] = useState("");
	const [newMerchandiseCategory, setNewMerchandiseCategory] = useState("");
	const [isCreatingMerchandise, setIsCreatingMerchandise] = useState(false);

	const MERCHANDISE_CATEGORY_OPTIONS = [
		{ label: "Refrigerada", value: "1" },
		{ label: "Perecedera", value: "2" },
		{ label: "Peligrosa", value: "3" },
		{ label: "Ordinaria", value: "4" },
		{ label: "Química", value: "5" },
	];

	const [isCreatePresentationOpen, setIsCreatePresentationOpen] = useState(false);
	const [newPresentationName, setNewPresentationName] = useState("");
	const [isCreatingPresentation, setIsCreatingPresentation] = useState(false);
	const [activeMerchandiseForPresentation, setActiveMerchandiseForPresentation] = useState<string | null>(null);
	const [activePresentationRow, setActivePresentationRow] = useState<{ ci: number; mi: number } | null>(null);

	const [isCreateCustomerOpen, setIsCreateCustomerOpen] = useState(false);
	const [newCustomerName, setNewCustomerName] = useState("");
	const [isCreatingCustomer, setIsCreatingCustomer] = useState(false);
	const [activeConsigneeIndex, setActiveConsigneeIndex] = useState<number | null>(null);

	const [activeMerchandiseRow, setActiveMerchandiseRow] = useState<{ ci: number; mi: number } | null>(null);

	const [consigneeDrafts, setConsigneeDrafts] = useState<
		Array<{
			customer_id: string;
			customer_name: string;
			customer_cif: string;
			trade_name: string;
			customer_type: string;
			isExisting: boolean;
			merchandises: Array<{
				merchandise: string;
				merchandise_description: string;
				quantity: string;
				weight: string;
				package_count: string;
				merchandise_id?: string | null;
				merchandise_presentation_id?: string | null;
				merchandise_presentation_name?: string | null;
				consignee_customer_id: string;
			}>;
		}>
	>([]);

	// Inicializar drafts desde el detalle (sin limpiar si ya se está editando)
	useEffect(() => {
		if (isEditing && consigneeDrafts.length > 0) return;
		if (!detail?.consignees) {
			if (!isEditing) setConsigneeDrafts([]);
			return;
		}
		setConsigneeDrafts(
			detail.consignees.map((c) => ({
				customer_id: c.customer_id || c.customer?.customer_id || "",
				customer_name:
					c.customer?.legal_name || c.customer_name || "",
				customer_cif: c.customer?.cif_code || c.customer_cif || "",
				trade_name: c.customer?.trade_name || "",
				customer_type: c.customer?.customer_type || "",
				isExisting: true,
				merchandises: (c.merchandises || []).map((m) => ({
					merchandise: m.merchandise_name || "",
					merchandise_description: m.merchandise_description || "",
					quantity: m.quantity != null ? String(m.quantity) : "",
					weight: m.weight != null ? String(m.weight) : "",
					package_count:
						m.package_count != null ? String(m.package_count) : "",
					merchandise_id: m.merchandise_id,
					merchandise_presentation_id: m.merchandise_presentation_id,
					merchandise_presentation_name:
						m.merchandise_presentation_name || null,
					consignee_customer_id:
						c.customer_id || c.customer?.customer_id || "",
				})),
			})),
		);
		setRemovedConsigneeIds([]);
	}, [detail, isEditing]);

	// Cargar presentaciones para las mercaderías existentes al entrar a edición
	useEffect(() => {
		if (!isEditing) return;
		consigneeDrafts.forEach((c) => {
			c.merchandises.forEach((m) => {
				if (m.merchandise_id) loadPresentations(m.merchandise_id);
			});
		});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isEditing]);

	const agencyOptions = [
		{ label: "+ Agregar agencia", value: "__add_agency__" },
		...agencies.map((a) => ({ label: a.name, value: a.agency_id })),
	];

	useImperativeHandle(ref, () => ({
		save: () => {
			const originalIds = (detail.consignees || []).map(
				(c) => c.customer_id || c.customer?.customer_id || "",
			);
			const newConsignees = consigneeDrafts
				.filter((c) => !originalIds.includes(c.customer_id))
				.map((c) => ({ customer_id: c.customer_id }));

			const allMerchandises = consigneeDrafts.flatMap((c) =>
				c.merchandises.map((m) => ({
					merchandise: m.merchandise.trim() || null,
					merchandise_description:
						m.merchandise_description.trim() || null,
					quantity: m.quantity ? Number(m.quantity) : null,
					weight: m.weight ? Number(m.weight) : null,
					package_count: m.package_count
						? Number(m.package_count)
						: null,
					merchandise_id: m.merchandise_id || null,
					merchandise_presentation_id:
						m.merchandise_presentation_id || null,
					consignee_customer_id: m.consignee_customer_id || null,
				})),
			);

			onSave?.({
				description,
				document_number: documentNumber,
				shipping_company: shippingCompany,
				sender,
				is_alerted: isAlertedState,
				is_in_transit: isInTransitState,
				package_amount: packageAmount ? Number(packageAmount) : null,
				merchandise_weight: merchandiseWeight ? Number(merchandiseWeight) : null,
				agency_id: agencyId || null,
				billing_mode: billingMode || null,
				consignees: newConsignees.length ? newConsignees : undefined,
				remove_consignees: removedConsigneeIds.length
					? removedConsigneeIds
					: undefined,
				merchandises: allMerchandises.length ? allMerchandises : undefined,
			});
		},
	}));
	const isAlerted = Boolean(detail.is_alerted);
	const documentNumberFieldRef = useRef<HTMLDivElement | null>(null);

	useEffect(() => {
		const el = documentNumberFieldRef.current;
		if (!el || !onDocumentNumberVisibilityChange) return;

		onDocumentNumberVisibilityChange(true);
		const observer = new IntersectionObserver(
			([entry]) => {
				onDocumentNumberVisibilityChange(entry.isIntersecting);
			},
			{ threshold: 0.1 },
		);
		observer.observe(el);
		return () => observer.disconnect();
	}, [onDocumentNumberVisibilityChange, detail.operation_order_id]);

	const [documentNumber, setDocumentNumber] = useState(detail.document_number || "");
	const [shippingCompany, setShippingCompany] = useState(detail.shipping_company || "");
	const [sender, setSender] = useState(detail.sender || "");
	const [packageAmount, setPackageAmount] = useState(String(detail.total_packages_count ?? ""));
	const [merchandiseWeight, setMerchandiseWeight] = useState(String(detail.total_weight ?? ""));
	const [description, setDescription] = useState(detail.description || "");
	const [isAlertedState, setIsAlertedState] = useState(Boolean(detail.is_alerted));
	const [isInTransitState, setIsInTransitState] = useState(Boolean(detail.is_in_transit));
	const [agencyId, setAgencyId] = useState(detail.agency_id || "");
	const [billingMode, setBillingMode] = useState(detail.billing_mode || "");

	useEffect(() => {
		if (isEditing) {
			setDocumentNumber(detail.document_number || "");
			setShippingCompany(detail.shipping_company || "");
			setSender(detail.sender || "");
			setPackageAmount(String(detail.total_packages_count ?? ""));
			setMerchandiseWeight(String(detail.total_weight ?? ""));
			setDescription(detail.description || "");
			setIsAlertedState(Boolean(detail.is_alerted));
			setIsInTransitState(Boolean(detail.is_in_transit));
			setAgencyId(detail.agency_id || "");
			setBillingMode(detail.billing_mode || "");
		}
	}, [isEditing, detail]);

	const inputClass = "w-full! rounded-md! text-[15px]! text-white! dark:bg-[#272b34]! dark:border-slate-600!";

	const handleCreateAgency = async () => {
		if (!companyId || !moduleCode || !newAgencyName.trim()) {
			setCreateAgencyError("El nombre es obligatorio.");
			return;
		}
		setIsCreatingAgency(true);
		setCreateAgencyError(null);
		try {
			const result = await registerAgency.mutateAsync({
				company_id: companyId,
				module_code: moduleCode,
				name: newAgencyName.trim(),
			});
			setAgencyId(result.agency_id);
			setNewAgencyName("");
			setIsCreateAgencyOpen(false);
		} catch (error) {
			setCreateAgencyError("Error al crear la agencia.");
		} finally {
			setIsCreatingAgency(false);
		}
	};

	const handleCreateMerchandise = async () => {
		if (!companyId || !moduleCode || !newMerchandiseName.trim()) return;
		setIsCreatingMerchandise(true);
		try {
			const result = await warehouseHttpHandler.post<{ merchandise_id: string }>(
				`/companies/${companyId}/modules/${moduleCode}/merchandises`,
				{
					name: newMerchandiseName.trim(),
					description: newMerchandiseDescription.trim() || null,
					category: newMerchandiseCategory ? Number(newMerchandiseCategory) : null,
				},
			);
			await merchandisesQuery.refetch();
			if (activeMerchandiseRow && result?.merchandise_id) {
				const next = [...consigneeDrafts];
				const { ci, mi } = activeMerchandiseRow;
				if (next[ci]?.merchandises?.[mi]) {
					next[ci].merchandises[mi].merchandise_id = result.merchandise_id;
					next[ci].merchandises[mi].merchandise = newMerchandiseName.trim();
					next[ci].merchandises[mi].merchandise_presentation_id = null;
					next[ci].merchandises[mi].merchandise_presentation_name = null;
				}
				setConsigneeDrafts(next);
				loadPresentations(result.merchandise_id);
			}
			setNewMerchandiseName("");
			setNewMerchandiseDescription("");
			setNewMerchandiseCategory("");
			setIsCreateMerchandiseOpen(false);
			setActiveMerchandiseRow(null);
		} catch {
			// noop
		} finally {
			setIsCreatingMerchandise(false);
		}
	};

	const handleCreatePresentation = async () => {
		if (!companyId || !moduleCode || !activeMerchandiseForPresentation || !newPresentationName.trim()) return;
		setIsCreatingPresentation(true);
		try {
			await warehouseHttpHandler.post(
				`/companies/${companyId}/modules/${moduleCode}/merchandises/${activeMerchandiseForPresentation}/presentations`,
				{ presentations: [{ name: newPresentationName.trim() }] },
			);
			const data = await warehouseHttpHandler.get<any[]>(
				`/companies/${companyId}/modules/${moduleCode}/merchandises/${activeMerchandiseForPresentation}/presentations`,
			);
			setPresentationsMap((prev) => ({ ...prev, [activeMerchandiseForPresentation]: data ?? [] }));
			const newPres = (data ?? []).find((p: any) => p.name === newPresentationName.trim());
			if (newPres && activePresentationRow) {
				const { ci, mi } = activePresentationRow;
				setConsigneeDrafts((prev) => {
					const next = [...prev];
					if (next[ci]?.merchandises?.[mi]) {
						next[ci].merchandises[mi].merchandise_presentation_id = newPres.merchandise_presentation_id;
						next[ci].merchandises[mi].merchandise_presentation_name = newPres.name;
					}
					return next;
				});
			}
			setNewPresentationName("");
			setIsCreatePresentationOpen(false);
			setActiveMerchandiseForPresentation(null);
			setActivePresentationRow(null);
		} catch {
			// noop
		} finally {
			setIsCreatingPresentation(false);
		}
	};

	const handleCreateCustomer = async () => {
		if (!companyId || !moduleCode || !newCustomerName.trim()) return;
		setIsCreatingCustomer(true);
		try {
			const result = await warehouseHttpHandler.post<{ customer_id: string }>(
				`/companies/${companyId}/modules/${moduleCode}/customers`,
				{ legal_name: newCustomerName.trim() },
			);
			await customersQuery.refetch();
			if (activeConsigneeIndex !== null && result?.customer_id) {
				const next = [...consigneeDrafts];
				if (next[activeConsigneeIndex]) {
					next[activeConsigneeIndex].customer_id = result.customer_id;
					next[activeConsigneeIndex].customer_name = newCustomerName.trim();
				}
				setConsigneeDrafts(next);
			}
			setNewCustomerName("");
			setIsCreateCustomerOpen(false);
			setActiveConsigneeIndex(null);
		} catch {
			// noop
		} finally {
			setIsCreatingCustomer(false);
		}
	};

	return (
		<>
		<section className="relative flex flex-col gap-3">
			{isAlerted && !hideAlertedBadge ? <AlertedMerchandiseBadge /> : null}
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
				{!hidePoCode && (
					<DetailField
						label="Código PO"
						value={
							<span className="font-semibold text-slate-800 dark:text-slate-100">
								{detail.po_code || "—"}
							</span>
						}
						icon={<FileSpreadsheet size={18} />}
					/>
				)}
				<div ref={documentNumberFieldRef}>
					<DetailField
						label="No. Documento"
						value={
							isEditing ? (
								<InputText
									value={documentNumber}
									onChange={(e) => setDocumentNumber(e.target.value)}
									className={inputClass}
								/>
							) : (
								detail.document_number || "—"
							)
						}
						icon={<FileText size={18} />}
					/>
				</div>
				<DetailField
					label="Naviera / Compañía de envío"
					value={
						isEditing ? (
							<InputText
								value={shippingCompany}
								onChange={(e) => setShippingCompany(e.target.value)}
								className={inputClass}
							/>
						) : (
							detail.shipping_company || "—"
						)
					}
					icon={<Ship size={18} />}
				/>
				<DetailField
					label="Remitente"
					value={
						isEditing ? (
							<InputText
								value={sender}
								onChange={(e) => setSender(e.target.value)}
								className={inputClass}
							/>
						) : (
							detail.sender || "—"
						)
					}
					icon={<Truck size={18} />}
				/>
				<DetailField
					label="Cantidad de Bultos"
					value={
						isEditing ? (
							<InputText
								type="number"
								value={packageAmount}
								onChange={(e) => setPackageAmount(e.target.value)}
								className={inputClass}
							/>
						) : (
							formatOptionalNumber(detail.total_packages_count, "bultos")
						)
					}
					icon={<Package size={18} />}
				/>
				<DetailField
					label="Peso Total"
					value={
						isEditing ? (
							<InputText
								type="number"
								value={merchandiseWeight}
								onChange={(e) => setMerchandiseWeight(e.target.value)}
								className={inputClass}
							/>
						) : (
							formatOptionalNumber(detail.total_weight, "kg")
						)
					}
					icon={<Scale size={18} />}
				/>
				{!hideDescription && (
					<DetailField
						label="Descripción"
						value={
						isEditing ? (
							<Textarea
								rows={6}
								value={description}
								onChange={(e) => setDescription(e.target.value)}
								className={inputClass}
							/>
						) : (
							<span className="whitespace-pre-line">{detail.description || "—"}</span>
						)
					}
					icon={<Info size={18} />}
					containerClass={
						detail.description?.length && detail.description?.length > 80
							? "col-span-3"
							: ""
					}
				/>
				)}
				{isEditing && (
					<>
						<DetailField
							label="Agencia"
							value={
								<Dropdown
									appearance="dark"
									options={agencyOptions}
									value={agencyId || null}
									onChange={(value) => {
										const raw =
											typeof value === "object" &&
											value !== null &&
											"value" in value
												? String(
														(value as { value: unknown }).value,
													)
												: String(value ?? "");
										if (raw === "__add_agency__") {
											setIsCreateAgencyOpen(true);
											return;
										}
										setAgencyId(raw === "null" ? "" : raw);
									}}
									placeholder="Seleccionar agencia"
									className="w-full! rounded-md! text-[15px]! text-white! dark:bg-[#272b34]! dark:border-slate-600!"
								/>
							}
							icon={<Truck size={18} />}
						/>
						<DetailField
							label="Modo Facturación"
							value={
								<Dropdown
									appearance="dark"
									options={BILLING_MODE_OPTIONS}
									value={billingMode || undefined}
									onChange={(value) => {
										const raw =
											typeof value === "object" && value !== null && "value" in value
												? String((value as { value: unknown }).value)
												: String(value ?? "");
										setBillingMode(raw);
									}}
									placeholder="Seleccionar"
									className="w-full! rounded-md! text-[15px]! text-white! dark:bg-[#272b34]! dark:border-slate-600!"
								/>
							}
							icon={<FileText size={18} />}
						/>
						<DetailField
							label="Alertas"
							value={
								<div className="flex items-center gap-4">
									<Checkbox
										label="Alertado"
										checked={isAlertedState}
										onChange={(e) => setIsAlertedState(e.target.checked)}
									/>
									<Checkbox
										label="En tránsito"
										checked={isInTransitState}
										onChange={(e) => setIsInTransitState(e.target.checked)}
									/>
								</div>
							}
							icon={<Info size={18} />}
						/>
					</>
				)}
			</div>

			{/* Resumen de operación (solo lectura) */}
			{!isEditing && (
				<div className="grid grid-cols-4 max-[560px]:grid-cols-2 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 overflow-hidden">
					{/* Agencia */}
					<div className="py-2.5 px-3.5 flex flex-col gap-1 min-w-0">
						<span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
							<Building2 size={12} className="shrink-0" aria-hidden="true" />
							Agencia
						</span>
						<span className={`text-sm truncate ${detail.agency_name || detail.agency_id ? "font-medium text-slate-800 dark:text-slate-100" : "font-normal text-slate-400 dark:text-slate-500"}`}>
							{detail.agency_name || detail.agency_id || "Sin asignar"}
						</span>
					</div>

					{/* En tránsito */}
					<div className="py-2.5 px-3.5 flex flex-col gap-1 min-w-0 border-l border-slate-200 dark:border-slate-700">
						<span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
							<Truck size={12} className="shrink-0" aria-hidden="true" />
							En tránsito
						</span>
						<span className="inline-flex items-center gap-2 text-sm font-medium text-slate-800 dark:text-slate-100">
							<span className={`size-1.5 rounded-full shrink-0 ${detail.is_in_transit ? "bg-teal-400" : "bg-slate-400 dark:bg-slate-500"}`} aria-hidden="true" />
							{detail.is_in_transit ? "Sí" : "No"}
						</span>
					</div>

					{/* Facturación */}
					<div className="py-2.5 px-3.5 flex flex-col gap-1 min-w-0 border-l border-slate-200 dark:border-slate-700 max-[560px]:border-l-0 max-[560px]:border-t">
						<span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
							<Receipt size={12} className="shrink-0" aria-hidden="true" />
							Facturación
						</span>
						<span className={`text-sm truncate ${detail.billing_mode ? "font-medium text-slate-800 dark:text-slate-100" : "font-normal text-slate-400 dark:text-slate-500"}`}>
							{detail.billing_mode ? translateBillingMode(detail.billing_mode) : "Sin definir"}
						</span>
					</div>

					{/* Consolidado */}
					<div className="py-2.5 px-3.5 flex flex-col gap-1 min-w-0 border-l border-slate-200 dark:border-slate-700 max-[560px]:border-t">
						<span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
							<Layers size={12} className="shrink-0" aria-hidden="true" />
							Consolidado
						</span>
						{detail.is_consolidated ? (
							<span className="inline-flex items-center gap-1 w-fit rounded-full px-2 py-0.5 text-xs font-medium bg-indigo-500/18 border border-indigo-400/35 text-indigo-300">
								<Check size={11} className="shrink-0" aria-hidden="true" />
								Sí
							</span>
						) : (
							<span className="inline-flex items-center gap-2 text-sm font-medium text-slate-800 dark:text-slate-100">
								<span className="size-1.5 rounded-full shrink-0 bg-slate-400 dark:bg-slate-500" aria-hidden="true" />
								No
							</span>
						)}
					</div>
				</div>
			)}

			{!hideConsigneesSection && (
			<>
			{/* Consignatarios y mercadería */}
			<h4 className={sectionTitleClassName}>
				Consignatarios y mercadería{" "}
				<span className="font-normal text-slate-400 dark:text-slate-500">
					({consigneeDrafts.length} clientes)
				</span>
			</h4>

			{consigneeDrafts.length === 0 && (
				<p className="text-sm text-slate-500 dark:text-slate-400 px-1">
					Sin consignatarios registrados.
				</p>
			)}

			{isEditing && (
				<div className="flex justify-end">
					<Button
						type="button"
						size="small"
						label="Agregar cliente"
						onClick={() =>
							setConsigneeDrafts((prev) => [
								...prev,
								{
									customer_id: "",
									customer_name: "",
									customer_cif: "",
									trade_name: "",
									customer_type: "",
									isExisting: false,
									merchandises: [],
								},
							])
						}
						className="text-[13px]! rounded-md! bg-alpac-primary-500 text-white!"
					/>
				</div>
			)}

			{consigneeDrafts.length > 0 && (
				<>
					{/* Encabezados de columnas (una sola vez) */}
					<div className="grid grid-cols-1 lg:grid-cols-3 gap-4 border-b border-slate-300 dark:border-slate-600 pb-2 lg:divide-x lg:divide-slate-200 dark:lg:divide-slate-700">
						<span className="text-xs font-bold tracking-wider text-slate-500 dark:text-slate-200 lg:col-span-1 lg:pr-4">
							Clientes
						</span>
						<span className="text-xs font-bold tracking-wider text-slate-500 dark:text-slate-200 lg:col-span-2 lg:pl-4">
							Mercaderías
						</span>
					</div>

					<div className="flex flex-col">
						{consigneeDrafts.map((consignee, ci) => (
							<div key={ci}>
								{/* Fila por consignatario */}
								<div className="grid grid-cols-1 lg:grid-cols-3 gap-4 py-3 lg:divide-x lg:divide-slate-200 dark:lg:divide-slate-700">
									{/* Columna izquierda: Clientes (2 filas × 2 campos) */}
									<div className="grid grid-cols-2 gap-x-4 gap-y-2 lg:col-span-1 lg:pr-4">
										<div className="flex flex-col">
											<span className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500">
												Nombre legal
											</span>
											{isEditing ? (
												<Dropdown
													appearance="dark"
													options={[
														{ label: "+ Agregar cliente", value: "__add_customer__" },
														...customers.map((c: any) => ({
															label: c.legal_name || c.trade_name || c.customer_id,
															value: c.customer_id,
														})),
														...(consignee.customer_id &&
														!customers.some((c: any) => c.customer_id === consignee.customer_id)
															? [
																	{
																		label: consignee.customer_name || consignee.customer_id,
																		value: consignee.customer_id,
																	},
																]
															: []),
													]}
													value={consignee.customer_id || null}
													onChange={(value) => {
														const raw =
															typeof value === "object" &&
															value !== null &&
															"value" in value
																? String((value as { value: unknown }).value)
																: String(value ?? "");
														if (raw === "__add_customer__") {
															setActiveConsigneeIndex(ci);
															setIsCreateCustomerOpen(true);
															return;
														}
														const cust = customers.find((c: any) => c.customer_id === raw);
														const next = [...consigneeDrafts];
														next[ci].customer_id = raw || "";
														next[ci].customer_name = cust?.legal_name || "";
														next[ci].customer_cif = cust?.cif_code || cust?.identification_number || "";
														next[ci].trade_name = cust?.trade_name || "";
														next[ci].customer_type = cust?.customer_type || "";
														setConsigneeDrafts(next);
													}}
													placeholder="Seleccionar cliente"
													isLoading={customersQuery.isPending || customersQuery.isFetching}
													menuClassName="w-auto! max-w-[360px]!"
													menuWidth={320}
													className="w-full! rounded-md! text-[13px]! text-white! dark:bg-[#272b34]! dark:border-slate-600!"
												/>
											) : (
												<span className="text-sm text-slate-800 dark:text-slate-100">
													{consignee.customer_name || "—"}
												</span>
											)}
										</div>
										<div className="flex flex-col">
											<span className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500">
												Cif
											</span>
											<span className="text-sm text-slate-800 dark:text-slate-100">
												{consignee.customer_cif || "—"}
											</span>
										</div>
										<div className="flex flex-col">
											<span className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500">
												Nombre comercial
											</span>
											<span className="text-sm text-slate-800 dark:text-slate-100">
												{consignee.trade_name || "—"}
											</span>
										</div>
										<div className="flex flex-col">
											<span className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500">
												Tipo de cliente
											</span>
											<span className="text-sm text-slate-800 dark:text-slate-100">
												{consignee.customer_type || "—"}
											</span>
										</div>
										{isEditing && (
											<div className="col-span-2 flex justify-end">
												<Button
													type="button"
													size="small"
													label="Quitar cliente"
													onClick={() => {
														setRemovedConsigneeIds((prev) =>
															prev.includes(consignee.customer_id)
																? prev
																: [...prev, consignee.customer_id],
														);
														setConsigneeDrafts((prev) =>
															prev.filter(
																(_, i) => i !== ci,
															),
														);
													}}
													className="text-[12px]! rounded-md! bg-red-500 text-white!"
												/>
											</div>
										)}
									</div>

									{/* Columna derecha: Mercaderías */}
									<div className="flex flex-col gap-2 lg:col-span-2 lg:pl-4">
										{(!consignee.merchandises ||
											consignee.merchandises.length === 0) && (
											<p className="text-sm text-slate-500 dark:text-slate-400">
												Sin mercaderías registradas.
											</p>
										)}
										{consignee.merchandises &&
											consignee.merchandises.length > 0 &&
											consignee.merchandises.map((m, mi) => (
												<div key={mi} className="flex flex-col gap-1">
													<div className="grid grid-cols-5 gap-2 text-sm">
														<div className="flex flex-col">
															<span className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500">
																Mercadería
															</span>
															{isEditing ? (
																<Dropdown
																	appearance="dark"
																	options={[
																		{ label: "+ Agregar mercadería", value: "__add_merchandise__" },
																		...products.map((p: any) => ({
																			label: p.name,
																			value: p.merchandise_id,
																		})),
																		...(m.merchandise_id &&
																		!products.some((p: any) => p.merchandise_id === m.merchandise_id)
																			? [
																					{
																						label: m.merchandise || m.merchandise_id,
																						value: m.merchandise_id,
																					},
																				]
																			: []),
																	]}
																	value={m.merchandise_id || null}
																	onChange={(value) => {
																		const raw =
																			typeof value === "object" &&
																			value !== null &&
																			"value" in value
																				? String((value as { value: unknown }).value)
																				: String(value ?? "");
																		if (raw === "__add_merchandise__") {
																			setActiveMerchandiseRow({ ci, mi });
																			setIsCreateMerchandiseOpen(true);
																			return;
																		}
																		const next = [...consigneeDrafts];
																		next[ci].merchandises[mi].merchandise_id = raw || null;
																		const prod = products.find((p: any) => p.merchandise_id === raw);
																		next[ci].merchandises[mi].merchandise = prod?.name || "";
																		next[ci].merchandises[mi].merchandise_id = raw || null;
																		next[ci].merchandises[mi].merchandise_presentation_id = null;
																		next[ci].merchandises[mi].merchandise_presentation_name = null;
																		loadPresentations(raw);
																		setConsigneeDrafts(next);
																	}}
																	placeholder="Seleccionar"
																	isLoading={merchandisesQuery.isPending || merchandisesQuery.isFetching}
																	menuClassName="w-auto! max-w-[360px]!"
																	menuWidth={320}
																	className="w-full! rounded-md! text-[13px]! text-white! dark:bg-[#272b34]! dark:border-slate-600!"
																/>
															) : (
																<span className="text-slate-800 dark:text-slate-100">
																	{m.merchandise || "—"}
																</span>
															)}
														</div>
														<div className="flex flex-col">
															<span className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500">
																Presentación
															</span>
															{isEditing ? (
																<Dropdown
																	appearance="dark"
																	options={[
																		{ label: "+ Agregar presentación", value: "__add_presentation__" },
																		...(presentationsMap[m.merchandise_id || ""] || []).map((p: any) => ({
																			label: p.name,
																			value: p.merchandise_presentation_id,
																		})),
																		...(m.merchandise_presentation_id &&
																		!(presentationsMap[m.merchandise_id || ""] || []).some((p: any) => p.merchandise_presentation_id === m.merchandise_presentation_id)
																			? [
																					{
																						label: m.merchandise_presentation_name || m.merchandise_presentation_id,
																						value: m.merchandise_presentation_id,
																					},
																				]
																			: []),
																	]}
																	value={m.merchandise_presentation_id || null}
																	onChange={(value) => {
																		const raw =
																			typeof value === "object" &&
																			value !== null &&
																			"value" in value
																				? String((value as { value: unknown }).value)
																				: String(value ?? "");
																		if (raw === "__add_presentation__") {
																			if (!m.merchandise_id) return;
																			setActiveMerchandiseForPresentation(m.merchandise_id);
																			setActivePresentationRow({ ci, mi });
																			setIsCreatePresentationOpen(true);
																			return;
																		}
																		const next = [...consigneeDrafts];
																		next[ci].merchandises[mi].merchandise_presentation_id = raw || null;
																		const list = presentationsMap[m.merchandise_id || ""] || [];
																		const pres = list.find((p: any) => p.merchandise_presentation_id === raw);
																		next[ci].merchandises[mi].merchandise_presentation_name = pres?.name || null;
																		setConsigneeDrafts(next);
																	}}
																	placeholder="Seleccionar"
																	menuClassName="w-auto! max-w-[360px]!"
																	menuWidth={320}
																	className="w-full! rounded-md! text-[13px]! text-white! dark:bg-[#272b34]! dark:border-slate-600!"
																/>
															) : (
																<span className="text-slate-800 dark:text-slate-100">
																	{m.merchandise_presentation_name || "—"}
																</span>
															)}
														</div>
														<div className="flex flex-col">
															<span className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500">
																Cantidad
															</span>
															{isEditing ? (
																<InputText
																	type="number"
																	value={m.quantity}
																	onChange={(e) => {
																		const next = [...consigneeDrafts];
																		next[ci].merchandises[mi].quantity = e.target.value;
																		setConsigneeDrafts(next);
																	}}
																	className="w-full! rounded-md! text-[13px]! text-white! dark:bg-[#272b34]! dark:border-slate-600!"
																/>
															) : (
																<span className="text-slate-800 dark:text-slate-100">
																	{m.quantity || "—"}
																</span>
															)}
														</div>
														<div className="flex flex-col">
															<span className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500">
																Peso
															</span>
															{isEditing ? (
																<InputText
																	type="number"
																	value={m.weight}
																	onChange={(e) => {
																		const next = [...consigneeDrafts];
																		next[ci].merchandises[mi].weight = e.target.value;
																		setConsigneeDrafts(next);
																	}}
																	className="w-full! rounded-md! text-[13px]! text-white! dark:bg-[#272b34]! dark:border-slate-600!"
																/>
															) : (
																<span className="text-slate-800 dark:text-slate-100">
																	{m.weight ? `${m.weight} kg` : "—"}
																</span>
															)}
														</div>
														<div className="flex flex-col">
															<span className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500">
																Bultos
															</span>
															{isEditing ? (
																<InputText
																	type="number"
																	value={m.package_count}
																	onChange={(e) => {
																		const next = [...consigneeDrafts];
																		next[ci].merchandises[mi].package_count = e.target.value;
																		setConsigneeDrafts(next);
																	}}
																	className="w-full! rounded-md! text-[13px]! text-white! dark:bg-[#272b34]! dark:border-slate-600!"
																/>
															) : (
																<span className="text-slate-800 dark:text-slate-100">
																	{m.package_count ? `${m.package_count} bultos` : "—"}
																</span>
															)}
														</div>
													</div>
													{isEditing ? (
														<InputText
															value={m.merchandise_description}
															onChange={(e) => {
																const next = [...consigneeDrafts];
																next[ci].merchandises[mi].merchandise_description = e.target.value;
																setConsigneeDrafts(next);
															}}
															placeholder="Descripción"
															className="w-full! rounded-md! text-[13px]! text-white! dark:bg-[#272b34]! dark:border-slate-600!"
														/>
													) : (
														m.merchandise_description && (
															<p className="text-xs text-slate-500 dark:text-slate-400 pl-1">
																{m.merchandise_description}
															</p>
														)
													)}
													{isEditing && (
														<div className="flex justify-end">
															<Button
																type="button"
																size="small"
																label="Quitar mercadería"
																onClick={() => {
																	const next = [...consigneeDrafts];
																	next[ci].merchandises.splice(mi, 1);
																	setConsigneeDrafts(next);
																}}
																className="text-[12px]! rounded-md! bg-red-500 text-white!"
															/>
														</div>
													)}
													{mi < (consignee.merchandises?.length ?? 0) - 1 && (
														<hr className="border-t border-slate-200 dark:border-slate-700 my-1" />
													)}
												</div>
											))}
									</div>
								</div>

								{isEditing && (
									<div className="flex justify-end mt-2">
										<Button
											type="button"
											size="small"
											label="Agregar mercadería"
											onClick={() => {
												const next = [...consigneeDrafts];
												next[ci].merchandises.push({
													merchandise: "",
													merchandise_description: "",
													quantity: "",
													weight: "",
													package_count: "",
													merchandise_id: null,
													merchandise_presentation_id: null,
													merchandise_presentation_name: null,
													consignee_customer_id: consignee.customer_id,
												});
												setConsigneeDrafts(next);
											}}
											className="text-[12px]! rounded-md! bg-alpac-primary-500 text-white!"
										/>
									</div>
								)}
								{ci < (consigneeDrafts.length ?? 0) - 1 && (
									<hr className="border-t-2 border-slate-300 dark:border-slate-600 my-2" />
								)}
							</div>
						))}
					</div>
				</>
			)}
			</>
			)}

		</section>

		<Modal
			isOpen={isCreateAgencyOpen}
			onClose={() => {
				setIsCreateAgencyOpen(false);
				setNewAgencyName("");
				setCreateAgencyError(null);
			}}
			variant="form"
			size="sm"
			title="Crear agencia"
			description="Registra una nueva agencia para seleccionarla en la orden."
		>
			<form
				className="flex flex-col gap-4"
				onSubmit={(e) => {
					e.preventDefault();
					handleCreateAgency();
				}}
			>
				<InputText
					label="Nombre de la agencia"
					value={newAgencyName}
					onChange={(e) => setNewAgencyName(e.target.value)}
					className="w-full! rounded-md! text-[15px]! text-white! dark:bg-[#272b34]! dark:border-slate-600!"
				/>
				{createAgencyError && (
					<span className="text-xs text-red-500 dark:text-red-400 font-medium">
						{createAgencyError}
					</span>
				)}
				<div className="flex justify-end gap-3">
					<Button
						type="button"
						size="giant"
						label="Cancelar"
						onClick={() => {
							setIsCreateAgencyOpen(false);
							setNewAgencyName("");
							setCreateAgencyError(null);
						}}
						disabled={isCreatingAgency}
						className="w-full sm:w-auto! text-[15px]! rounded-md! bg-white! dark:bg-transparent! text-slate-700! dark:text-slate-300! border! border-slate-300! dark:border-slate-600!"
					/>
					<Button
						type="submit"
						size="giant"
						label="Guardar"
						isLoading={isCreatingAgency}
						disabled={isCreatingAgency}
						className="w-full sm:w-auto! text-[15px]! rounded-md! bg-alpac-primary-500 text-white!"
					/>
				</div>
			</form>
		</Modal>

		{/* Modal crear mercadería */}
		<Modal
			isOpen={isCreateMerchandiseOpen}
			onClose={() => {
				setIsCreateMerchandiseOpen(false);
				setNewMerchandiseName("");
				setNewMerchandiseDescription("");
				setNewMerchandiseCategory("");
			}}
			variant="form"
			size="sm"
			title="Crear mercadería"
		>
			<form
				className="flex flex-col gap-4"
				onSubmit={(e) => { e.preventDefault(); handleCreateMerchandise(); }}
			>
				<InputText
					label="Nombre"
					value={newMerchandiseName}
					onChange={(e) => setNewMerchandiseName(e.target.value)}
					className="w-full! rounded-md! text-[15px]! text-white! dark:bg-[#272b34]! dark:border-slate-600!"
				/>
				<InputText
					label="Descripción"
					value={newMerchandiseDescription}
					onChange={(e) => setNewMerchandiseDescription(e.target.value)}
					className="w-full! rounded-md! text-[15px]! text-white! dark:bg-[#272b34]! dark:border-slate-600!"
				/>
				<Dropdown
					label="Categoría"
					appearance="dark"
					placeholder="Sin categoría"
					options={MERCHANDISE_CATEGORY_OPTIONS}
					value={newMerchandiseCategory}
					onChange={(v) => setNewMerchandiseCategory(String(v ?? ""))}
					className="w-full! rounded-md! text-[15px]!"
				/>
				<div className="flex justify-end gap-3">
					<Button type="button" size="giant" label="Cancelar" onClick={() => { setIsCreateMerchandiseOpen(false); setNewMerchandiseName(""); setNewMerchandiseDescription(""); setNewMerchandiseCategory(""); }} disabled={isCreatingMerchandise} className="w-full sm:w-auto! text-[15px]! rounded-md! bg-white! dark:bg-transparent! text-slate-700! dark:text-slate-300! border! border-slate-300! dark:border-slate-600!" />
					<Button type="submit" size="giant" label="Guardar" isLoading={isCreatingMerchandise} disabled={isCreatingMerchandise} className="w-full sm:w-auto! text-[15px]! rounded-md! bg-alpac-primary-500 text-white!" />
				</div>
			</form>
		</Modal>

		{/* Modal crear presentación */}
		<Modal
			isOpen={isCreatePresentationOpen}
			onClose={() => setIsCreatePresentationOpen(false)}
			variant="form"
			size="sm"
			title="Crear presentación"
		>
			<form
				className="flex flex-col gap-4"
				onSubmit={(e) => { e.preventDefault(); handleCreatePresentation(); }}
			>
				<InputText
					label="Nombre"
					value={newPresentationName}
					onChange={(e) => setNewPresentationName(e.target.value)}
					className="w-full! rounded-md! text-[15px]! text-white! dark:bg-[#272b34]! dark:border-slate-600!"
				/>
				<div className="flex justify-end gap-3">
					<Button type="button" size="giant" label="Cancelar" onClick={() => setIsCreatePresentationOpen(false)} disabled={isCreatingPresentation} className="w-full sm:w-auto! text-[15px]! rounded-md! bg-white! dark:bg-transparent! text-slate-700! dark:text-slate-300! border! border-slate-300! dark:border-slate-600!" />
					<Button type="submit" size="giant" label="Guardar" isLoading={isCreatingPresentation} disabled={isCreatingPresentation} className="w-full sm:w-auto! text-[15px]! rounded-md! bg-alpac-primary-500 text-white!" />
				</div>
			</form>
		</Modal>

		{/* Modal crear cliente */}
		<Modal
			isOpen={isCreateCustomerOpen}
			onClose={() => setIsCreateCustomerOpen(false)}
			variant="form"
			size="sm"
			title="Crear cliente"
		>
			<form
				className="flex flex-col gap-4"
				onSubmit={(e) => { e.preventDefault(); handleCreateCustomer(); }}
			>
				<InputText
					label="Nombre legal"
					value={newCustomerName}
					onChange={(e) => setNewCustomerName(e.target.value)}
					className="w-full! rounded-md! text-[15px]! text-white! dark:bg-[#272b34]! dark:border-slate-600!"
				/>
				<div className="flex justify-end gap-3">
					<Button type="button" size="giant" label="Cancelar" onClick={() => setIsCreateCustomerOpen(false)} disabled={isCreatingCustomer} className="w-full sm:w-auto! text-[15px]! rounded-md! bg-white! dark:bg-transparent! text-slate-700! dark:text-slate-300! border! border-slate-300! dark:border-slate-600!" />
					<Button type="submit" size="giant" label="Guardar" isLoading={isCreatingCustomer} disabled={isCreatingCustomer} className="w-full sm:w-auto! text-[15px]! rounded-md! bg-alpac-primary-500 text-white!" />
				</div>
			</form>
		</Modal>

		</>
	);
});