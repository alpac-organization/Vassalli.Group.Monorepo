import { Fragment, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import {
	Alert,
	Button,
	Checkbox,
	Dropdown,
	InputText,
	Modal,
	ScrollArea,
	SectionHeader,
	Textarea,
} from "@alpac/design-system";
import { Controller, useForm } from "react-hook-form";
import { Loader } from "@app/shared/components/loaders/loader";

import type {
	CreatedProductDto,
	CreateProductDraft,
	CreateProductDraftSource,
	CreateProductModalProps,
} from "@app/modules/product/ui/views/create-product-modal/create-product-modal.types";

import type { ProductUsageType } from "@app/core/enums/product-usage-type.enum";
import { RoleEnum } from "@app/core/enums/role.enum";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import type { CatalogLinkItemForm } from "@app/modules/product/ui/components/catalog-link-editor/catalog-link-editor.types";
import type { CreateProductRequest } from "@app/modules/product/domain/ApiContract/Requests/product/create-product.request";
import type { UpdateProductRequest } from "@app/modules/product/domain/ApiContract/Requests/product/update-product.request";
import type { GetSuppliersResponse } from "@app/modules/purchasing/domain/ApiContract/Responses/supplier/get-suppliers-response";
import type { GetProductCategoryResponse } from "@app/modules/product/domain/ApiContract/Responses/product-category/get-product-category.response";

import { useUserStore } from "@app/shared/stores/useUserStore";
import { useProduct } from "@app/modules/product/ui/hooks/useProduct";
import { useMappedError } from "@app/shared/hooks/useMappedError";
import { useUnitOfMeasurement } from "@app/modules/unit-of-measurement/hooks/useUnitOfMeasurement";
import { useAreas } from "@app/modules/admin/ui/hooks/areas/useAreas";
import { useCostCenters } from "@app/modules/admin/ui/hooks/cost-centers/useCostCenters";
import { CatalogLinkEditor } from "@app/modules/product/ui/components/catalog-link-editor/catalog-link-editor";
import {
	mapCatalogLinkItemsToTierPayload,
	mapTierPricesToCatalogForm,
	resolveLinkCurrency,
	resolveLinkCurrencyPayload,
	resolveLinkUnitMeasureId,
	validateCatalogLinkPreferentialDates,
} from "@app/modules/product/ui/components/catalog-link-editor/catalog-link-editor.types";
import { readPagedRows } from "@app/shared/utils/paged-response.utils";
import { SelectSupplierModal } from "@app/modules/purchasing/ui/pages/quotes/components/create-quote-modal/components/select-supplier-modal/select-supplier-modal";
import {
	buildStockConfiguration,
	GetTitleModalByProductUsageType,
	GetTitleModalToEditByProductUsageType,
} from "./create-product-modal.variants";
import {
	dropdownClassName,
	inputClassName,
	labelClassName,
} from "@app/modules/purchasing/ui/pages/supplier/utils/style";
import { toOptionalNumber } from "@app/shared/utils/globals.utils";

const primaryButtonClassName =
	"text-[15px]! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!";
const secondaryButtonClassName =
	"text-[15px]! rounded-md! text-slate-500! hover:bg-slate-200! bg-slate-500! dark:bg-slate-700! dark:text-slate-300! dark:hover:bg-slate-600!";

// configuration_stock solo existe en el formulario de productos operacionales.
// Para el resto de tipos la propiedad no se crea (no se envía ni como null).
const emptyFormValues = (
	companyId: string,
	moduleCode: string,
	usageType: ProductUsageType,
	defaultCostCenterId: string | null = null,
): CreateProductRequest => ({
	company_id: companyId,
	module_code: moduleCode,
	product_name: "",
	description: "",
	category_id: "",
	unit_measure_id: "",
	area_id: null,
	cost_center_id: defaultCostCenterId,
	product_usage_type: usageType,
	is_tax_exempt: false,
	suppliers: [],
	...(usageType === "Operational" ? { configuration_stock: null } : {}),
});

const resolveCreateProductDraft = (
	source: CreateProductDraftSource,
): CreateProductDraft | null => {
	if (!source.isOpen || !source.isEditMode) {
		return {
			formValues: emptyFormValues(
				source.companyId,
				source.moduleCode,
				source.usageType,
				source.defaultCostCenterId ?? null,
			),
			supplierLinks: [],
			categoryName: "",
		};
	}

	const productDetails = source.productDetails;

	if (!productDetails) return null;

	return {
		formValues: {
			company_id: source.companyId,
			module_code: source.moduleCode,
			product_name: productDetails.product_name ?? "",
			description: productDetails.description ?? "",
			category_id: productDetails.category_id ?? "",
			unit_measure_id: productDetails.unit_measure_id ?? "",
			cost_center_id: productDetails.cost_center_information?.cost_center_id ?? null,
			product_usage_type: source.usageType,
			is_tax_exempt: Boolean(productDetails.is_tax_exempt),
			suppliers: [],
		},
		categoryName: productDetails.category?.name ?? "",
		supplierLinks: readPagedRows(productDetails.suppliers).rows.map(
			(supplier) => ({
				entity_id: supplier.supplier_id,
				entity_label:
					supplier.commercial_name?.trim() ||
					supplier.supplier_legal_name ||
					supplier.supplier_id,
				unit_price: String(supplier.unit_price ?? ""),
				currency: resolveLinkCurrency(supplier.currency),
				lock_currency: true,
				unit_measure_id:
					supplier.unit_measure_id ?? productDetails.unit_measure_id ?? "",
				tier_prices: mapTierPricesToCatalogForm(
					supplier.tier_prices,
					supplier.currency,
				),
			}),
		),
	};
};

const mapSupplierLinksToPayload = (
	links: CatalogLinkItemForm[],
	productUnitMeasureId?: string | null,
) => {
	const resolvedProductUnitId = resolveLinkUnitMeasureId(productUnitMeasureId);

	return links
		.filter((link) => link.entity_id && link.unit_price.trim())
		.map((link) => {
			const effectiveUnitMeasureId =
				resolvedProductUnitId ?? resolveLinkUnitMeasureId(link.unit_measure_id);

			return {
				supplier_id: link.entity_id,
				unit_price: Number(link.unit_price),
				currency: resolveLinkCurrencyPayload(link.currency),
				unit_measure_id: effectiveUnitMeasureId,
				tier_prices: mapCatalogLinkItemsToTierPayload(
					link.tier_prices,
					link.currency,
					effectiveUnitMeasureId,
				),
			};
		});
};

export const CreateProductModal = ({
	isOpen,
	onClose,
	selectedProduct = null,
	onSubmit,
	onRequestSuccess,
	onRequestError,
	typeProductToRegister,
}: CreateProductModalProps) => {

	const { getMappedError } = useMappedError();
	const { companyId, moduleCode, role, costCenterId } =
		useUserStore();
	const isEditMode = Boolean(selectedProduct?.product_id);
	const isOperational = typeProductToRegister === "Operational";
	const isAdministrator = role === RoleEnum.ADMINISTRATOR;
	const isManager = role === RoleEnum.MANAGER;
	const isOperator = role === RoleEnum.OPERATOR;
	const isSupervisor = role === RoleEnum.SUPERVISOR;
	const needsOperationalAreaSelection =
		isOperational && !isEditMode && (isAdministrator || isManager);
	const canChooseOperationalCostCenter =
		isOperational && !isEditMode && (isAdministrator || isManager);
	const isOperationalEdit = isEditMode && isOperational;
	const isReadOnly =
		selectedProduct?.product_status === "Inactive" ||
		((isSupervisor || isOperator) && !isEditMode);

	const debugLog = (...args: unknown[]) => {
		if (isOperationalEdit) console.log(...args);
	};

	const { GetProductCategories, CreateProduct, UpdateProduct, GetProductDetails } =
		useProduct({
			getProductCategoryPayload: {
				company_id: companyId,
				module_code: moduleCode,
				category_type: typeProductToRegister,
			},
			getProductDetailsPayload:
				isOpen && selectedProduct?.product_id
					? {
						company_id: companyId,
						module_code: moduleCode,
						product_id: selectedProduct.product_id,
						page_number: 1,
						page_size: 100,
					}
					: undefined,
		});

	const { GetUnitMeasurements } = useUnitOfMeasurement({
		payloadUnitOfMeasurement: {
			companie_id: companyId,
			module_code: moduleCode,
		},
		enabled: isOpen,
	});

	const productDetails = GetProductDetails.data;

	const [selectedAreaId, setSelectedAreaId] = useState("");

	const { GetAreasByCompany } = useAreas(
		{
			company_id: companyId,
			module_code: moduleCode,
			only_operational: true,
		},
		{ enabled: isOpen && needsOperationalAreaSelection },
	);

	const { GetCostCenters, GetCostCentersByBranch } = useCostCenters({
		getCostCentersPayload:
			isOpen && needsOperationalAreaSelection && selectedAreaId
				? {
					company_id: companyId,
					module_code: moduleCode,
					area_id: selectedAreaId,
					only_operational: true,
				}
				: undefined,
		getCostCentersByBranchPayload:
			isOpen && isOperational && isEditMode
				? {
					company_id: companyId,
					module_code: moduleCode,
					only_operational: true,
				}
				: undefined,
	});

	const draftSource: CreateProductDraftSource = {
		isOpen,
		isEditMode,
		productDetails,
		companyId,
		moduleCode,
		usageType: typeProductToRegister,
	};

	const mountedDraft = resolveCreateProductDraft(draftSource);

	const [selectedCategoryIsService, setSelectedCategoryIsService] = useState(false);
	const [selectedProductCategory, setSelectedProductCategory] = useState(
		mountedDraft?.categoryName ?? "",
	);
	const [supplierLinks, setSupplierLinks] = useState<CatalogLinkItemForm[]>(
		mountedDraft?.supplierLinks ?? [],
	);
	const [supplierLinksDirty, setSupplierLinksDirty] = useState(false);
	const [isSelectSupplierOpen, setIsSelectSupplierOpen] = useState(false);
	// Solo se llena al editar un operacional; en los demás casos siempre es null
	const [submitError, setSubmitError] = useState<string | null>(null);
	const [appliedFormValues, setAppliedFormValues] = useState<CreateProductRequest>(
		() =>
			mountedDraft?.formValues ??
			emptyFormValues(companyId, moduleCode, typeProductToRegister),
	);
	const [syncedDraftSource, setSyncedDraftSource] =
		useState<CreateProductDraftSource>(draftSource);

	if (
		syncedDraftSource.isOpen !== draftSource.isOpen ||
		syncedDraftSource.isEditMode !== draftSource.isEditMode ||
		syncedDraftSource.productDetails !== draftSource.productDetails ||
		syncedDraftSource.companyId !== draftSource.companyId ||
		syncedDraftSource.moduleCode !== draftSource.moduleCode ||
		syncedDraftSource.usageType !== draftSource.usageType ||
		syncedDraftSource.defaultCostCenterId !== draftSource.defaultCostCenterId
	) {
		// Solo cambió la referencia del detalle (por ejemplo, un refetch en segundo plano)
		const onlyDetailsRefreshed =
			syncedDraftSource.isOpen === draftSource.isOpen &&
			syncedDraftSource.isEditMode === draftSource.isEditMode &&
			syncedDraftSource.companyId === draftSource.companyId &&
			syncedDraftSource.moduleCode === draftSource.moduleCode &&
			syncedDraftSource.usageType === draftSource.usageType;

		setSyncedDraftSource(draftSource);

		// Solo al editar un operacional: un refetch no debe pisar los proveedores ya modificados
		const shouldKeepUserEdits =
			isOperationalEdit && onlyDetailsRefreshed && supplierLinksDirty;

		if (!shouldKeepUserEdits) {
			const nextDraft = resolveCreateProductDraft(draftSource);
			if (nextDraft) {
				setAppliedFormValues(nextDraft.formValues);
				setSupplierLinks(nextDraft.supplierLinks);
				setSupplierLinksDirty(false);
				setSelectedProductCategory(nextDraft.categoryName);
				setSelectedCategoryIsService(false);
				setSelectedAreaId("");
				setIsSelectSupplierOpen(false);
				setSubmitError(null);
			}
		}
	}

	const {
		control,
		register,
		handleSubmit,
		reset,
		getValues,
		setValue,
		watch,
		unregister,
		clearErrors,
		formState: { errors },
	} = useForm<CreateProductRequest>({
		defaultValues: emptyFormValues(companyId, moduleCode, typeProductToRegister),
		values: appliedFormValues,
		mode: "onSubmit",
		disabled: isReadOnly
	});

	const isLoadingDetails =
		isEditMode && (GetProductDetails.isPending || GetProductDetails.isFetching);

	const productCategories = useMemo(() => {
		if (!GetProductCategories.data || !Array.isArray(GetProductCategories.data)) {
			return [];
		}

		const categories: GetProductCategoryResponse[] = GetProductCategories.data;

		return categories.map((item) => ({
			value: item.category_id,
			label: item.name,
		}));
	}, [GetProductCategories.data]);

	const unitMeasureOptions = useMemo(() => {
		const data = GetUnitMeasurements.data;
		if (!data || !Array.isArray(data)) return [];
		return data.map((item) => ({
			value: item.unit_measure_id,
			label: `${item.name}${item.symbol ? ` (${item.symbol})` : ""}`,
		}));
	}, [GetUnitMeasurements.data]);

	const operationalAreaOptions = useMemo(() => {
		const data = GetAreasByCompany.data;
		if (!data || !Array.isArray(data)) return [];

		return data.map((area) => ({
			value: area.work_area_id,
			label: area.work_area_name,
		}));
	}, [GetAreasByCompany.data]);

	const costCenterOptions = useMemo(() => {
		const data = needsOperationalAreaSelection
			? GetCostCenters.data
			: GetCostCentersByBranch.data;
		if (!data || !Array.isArray(data)) return [];

		return data.map((item) => ({
			value: item.cost_center_id,
			label: item.cost_center_name,
		}));
	}, [
		needsOperationalAreaSelection,
		GetCostCenters.data,
		GetCostCentersByBranch.data,
	]);

	const isLoadingCostCenters = needsOperationalAreaSelection
		? GetCostCenters.isPending || GetCostCenters.isFetching
		: GetCostCentersByBranch.isPending || GetCostCentersByBranch.isFetching;

	useEffect(() => {
		if (
			!isOpen ||
			!needsOperationalAreaSelection ||
			!selectedAreaId ||
			isLoadingCostCenters
		) {
			return;
		}

		if (costCenterOptions.length === 1) {
			setValue("cost_center_id", costCenterOptions[0].value, {
				shouldValidate: true,
			});
			clearErrors("cost_center_id");
		}
	}, [
		isOpen,
		needsOperationalAreaSelection,
		selectedAreaId,
		isLoadingCostCenters,
		costCenterOptions,
		setValue,
		clearErrors,
	]);

	const assignedSupplierIds = useMemo(
		() => supplierLinks.map((link) => link.entity_id).filter(Boolean),
		[supplierLinks],
	);

	const availableStockValue = watch("configuration_stock.available_quantity");
	const isSaving = CreateProduct.isPending || UpdateProduct.isPending;

	// La configuración de stock aplica solo al crear productos operacionales que no son servicios
	const showStockConfig = isOperational && !isEditMode && !selectedCategoryIsService;

	// Siempre notifica al padre, como el original. Solo al editar un operacional
	// muestra además el error dentro del modal (la alerta del padre queda detrás).
	const notifyError = (message: string) => {
		if (isOperationalEdit) setSubmitError(message);
		onRequestError?.(message);
	};

	const handleSupplierLinksChange = (items: CatalogLinkItemForm[]) => {
		setSupplierLinks(items);
		setSubmitError(null);
		if (isEditMode) setSupplierLinksDirty(true);
	};

	const handleClose = () => {
		reset(emptyFormValues(companyId, moduleCode, typeProductToRegister));
		setSupplierLinks([]);
		setSupplierLinksDirty(false);
		setSelectedProductCategory("");
		setSelectedCategoryIsService(false);
		setSelectedAreaId("");
		setIsSelectSupplierOpen(false);
		setSubmitError(null);
		onClose();
	};

	const handleSelectSuppliers = (suppliers: GetSuppliersResponse[]) => {
		const defaultUnitMeasureId = getValues("unit_measure_id")?.trim() ?? "";
		setSupplierLinks((prev) => {
			const existingIds = new Set(
				prev.map((link) => link.entity_id).filter(Boolean),
			);
			const nextItems = suppliers
				.filter((supplier) => !existingIds.has(supplier.supplier_id))
				.map((supplier) => ({
					entity_id: supplier.supplier_id,
					entity_label:
						supplier.commercial_name?.trim() ||
						supplier.supplier_legal_name ||
						supplier.supplier_id,
					unit_price: "",
					currency: "USD" as const,
					unit_measure_id: defaultUnitMeasureId,
					tier_prices: [],
				}));
			return [...prev, ...nextItems];
		});
		if (isEditMode) setSupplierLinksDirty(true);
		setSubmitError(null);
		setIsSelectSupplierOpen(false);
	};

	const validateSupplierLinks = () => {
		const invalidLink = supplierLinks.find(
			(link) => !link.entity_id || !link.unit_price.trim(),
		);
		if (invalidLink) {
			notifyError("Cada proveedor vinculado debe tener selección y precio unitario.");
			return false;
		}
		const preferentialError = validateCatalogLinkPreferentialDates(supplierLinks);
		if (preferentialError) {
			notifyError(preferentialError);
			return false;
		}
		return true;
	};

	const handleCreateProduct = (values: CreateProductRequest) => {
		if (isSupervisor || isOperator) return;
		if (!validateSupplierLinks()) return;

		const baseValues: CreateProductRequest = { ...values };
		delete baseValues.configuration_stock;

		const resolvedCostCenterId = !isOperational
			? null
			: canChooseOperationalCostCenter
				? (values.cost_center_id ?? null)
				: (costCenterId || null);

		const payload: CreateProductRequest = {
			...baseValues,
			company_id: companyId,
			module_code: moduleCode,
			product_name: values.product_name?.trim(),
			description: values.description?.trim() || undefined,
			product_usage_type: typeProductToRegister,
			is_tax_exempt: Boolean(values.is_tax_exempt),
			...(needsOperationalAreaSelection
				? { area_id: values.area_id ?? (selectedAreaId || null) }
				: {}),
			cost_center_id: resolvedCostCenterId,
			suppliers:
				supplierLinks.length > 0
					? mapSupplierLinksToPayload(supplierLinks, values.unit_measure_id)
					: undefined,
		};

		// Solo viaja al crear un operacional que no es servicio. En los demás casos
		// la propiedad no se envía (ni como null).
		if (showStockConfig) {
			payload.configuration_stock = buildStockConfiguration(
				values,
				typeProductToRegister,
			);
		}

		CreateProduct.mutate(payload, {
			onSuccess(product) {
				const createdProduct: CreatedProductDto = {
					data: product,
					product_name: payload.product_name,
					category_name: selectedProductCategory ?? "",
				};

				onRequestSuccess?.("Producto registrado correctamente.");
				onSubmit?.(createdProduct);
				handleClose();
			},
			onError(error) {
				const mappedError = getMappedError(error as ApiErrorResponse);
				notifyError(
					mappedError.description || "No se pudo registrar el producto.",
				);
			},
		});
	};

	const handleUpdateProduct = (values: CreateProductRequest) => {
		if (!selectedProduct?.product_id) return;
		// Solo se valida si el usuario modificó los proveedores
		if (supplierLinksDirty && !validateSupplierLinks()) return;

		const payload: UpdateProductRequest = {
			company_id: companyId,
			module_code: moduleCode,
			product_id: selectedProduct.product_id, // [JsonIgnore] en backend: va en la ruta
			product_name: values.product_name?.trim(),
			description: values.description?.trim() || undefined,
			category_id: values.category_id,
			unit_measure_id: values.unit_measure_id || null,
			product_usage_type: typeProductToRegister,
			is_tax_exempt: Boolean(values.is_tax_exempt),
			// Siempre se envía: el contrato la maneja como lista (default []), nunca omitida
			suppliers: mapSupplierLinksToPayload(supplierLinks, values.unit_measure_id),
		};

		// TEMPORAL: diagnóstico
		debugLog("[update] payload:", JSON.stringify(payload, null, 2), { supplierLinksDirty });

		UpdateProduct.mutate(payload, {
			onSuccess(response) {
				debugLog("[update] OK:", response); // TEMPORAL
				onRequestSuccess?.("Producto actualizado correctamente.");
				handleClose();
			},
			onError(error) {
				debugLog("[update] error crudo:", error); // TEMPORAL
				const mappedError = getMappedError(error as ApiErrorResponse);
				notifyError(
					mappedError.description || "No se pudo actualizar el producto.",
				);
			},
		});
	};

	const handleProduct = (values: CreateProductRequest) => {
		setSubmitError(null);

		if (isEditMode) {
			handleUpdateProduct(values);
			return;
		}
		handleCreateProduct(values);
	};

	// TEMPORAL: muestra qué campo bloquea el envío del formulario
	const onInvalid = (formErrors: unknown) => {
		debugLog("[submit] formulario inválido:", formErrors);
	};

	// react-hook-form conserva las reglas de un campo registrado aunque su input ya no
	// se renderice (por ejemplo, si el modal se abrió antes en modo crear). Si la
	// configuración de stock no aplica (edición o categoría de servicio), se
	// desregistra ANTES de validar para que no bloquee el envío.
	const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
		if (!showStockConfig) {
			unregister("configuration_stock");
			clearErrors("configuration_stock");
		}
		if (!needsOperationalAreaSelection) {
			unregister("area_id");
			clearErrors("area_id");
		}
		return handleSubmit(handleProduct, onInvalid)(event);
	};

	return (
		<>
			{isOpen && isLoadingDetails && (
				<Loader title="Cargando detalle del producto..." />
			)}

			<Modal
				isOpen={isOpen}
				onClose={handleClose}
				title={
					isEditMode
						? GetTitleModalToEditByProductUsageType[typeProductToRegister]
						: GetTitleModalByProductUsageType[typeProductToRegister]
				}
				variant="default"
				size="7xl"
				panelClassName="flex h-[min(calc(100dvh-2rem),56rem)] max-h-[calc(100dvh-2rem)] min-w-0 flex-col overflow-hidden rounded-xl sm:!rounded-2xl !p-4 sm:!p-6 [&>div:first-of-type]:shrink-0"
				contentClassName="flex min-h-0 flex-1 flex-col overflow-hidden"
				description={
					isEditMode
						? "Modifique la información del producto y sus proveedores vinculados."
						: "Complete el formulario para registrar un nuevo producto."
				}
			>
				<form
					onSubmit={handleFormSubmit}
					className="flex min-h-0 flex-1 flex-col overflow-hidden"
					noValidate
				>
					<ScrollArea className="min-h-0 flex-1" contentClassName="flex flex-col gap-6 pb-4 pr-1">
					<div className="grid grid-cols-1 gap-6 md:grid-cols-2">
						<InputText
							label="Nombre del producto"
							placeholder="Ej: Aceite Motor 15W40"
							isRequired
							error={errors.product_name?.message}
							className={inputClassName}
							labelClassName={labelClassName}
							disabled={isSaving || isLoadingDetails}
							{...register("product_name", {
								required: "El nombre del producto es obligatorio.",
								validate: (value) =>
									value.trim().length > 0 ||
									"El nombre del producto es obligatorio.",
								maxLength: {
									value: 80,
									message:
										"El nombre del producto no puede exceder los 80 caracteres.",
								},
							})}
						/>

						<Controller
							control={control}
							name="category_id"
							rules={{ required: "La categoría es obligatoria." }}
							render={({ field, fieldState }) => (
								<Dropdown
									label="Categoría"
									placeholder={
										GetProductCategories.isPending ||
											GetProductCategories.isFetching
											? "Cargando categorías..."
											: "Seleccione una categoría"
									}
									appearance="dark"
									isRequired
									value={field.value}
									disabled={
										(isSaving &&
											!GetProductCategories.isPending &&
											!GetProductCategories.isFetching) || isReadOnly
									}
									onChange={(value) => {
										field.onChange(value);

										const stringValue = String(value);
										const categories = Array.isArray(GetProductCategories.data)
											? GetProductCategories.data
											: [];
										const category = categories.find(
											(item: any) =>
												item.category_id === stringValue ||
												item.category_id == value,
										);
										const isService = Boolean(category?.is_service);

										setSelectedProductCategory(category?.name ?? "");
										setSelectedCategoryIsService(isService);

										// Los servicios no manejan stock: se limpian los campos y sus errores
										if (isService) {
											unregister("configuration_stock");
											clearErrors("configuration_stock");
										}
									}}
									options={productCategories ?? []}
									error={fieldState.error?.message}
									labelClassName={labelClassName}
									className={dropdownClassName}
								/>
							)}
						/>

						<Controller
							control={control}
							name="unit_measure_id"
							rules={{ required: "La unidad de medida es obligatoria." }}
							render={({ field, fieldState }) => (
								<Dropdown
									label="Unidad de medida"
									placeholder={
										GetUnitMeasurements.isPending ||
											GetUnitMeasurements.isFetching
											? "Cargando unidades..."
											: "Seleccione una unidad"
									}
									appearance="dark"
									isRequired
									value={field.value}
									disabled={isSaving || isLoadingDetails || isReadOnly}
									onChange={(value) => {
										const nextUnitMeasureId = String(value ?? "");
										field.onChange(nextUnitMeasureId);
										setSupplierLinks((prev) =>
											prev.map((link) => ({
												...link,
												unit_measure_id: nextUnitMeasureId,
											})),
										);
									}}
									options={unitMeasureOptions}
									error={fieldState.error?.message}
									labelClassName={labelClassName}
									className={dropdownClassName}
								/>
							)}
						/>

						{needsOperationalAreaSelection && (
							<Controller
								control={control}
								name="area_id"
								rules={{ required: "El área operacional es obligatoria" }}
								render={({ field, fieldState }) => (
									<Dropdown
										label="Área operacional"
										isRequired
										placeholder={
											GetAreasByCompany.isPending || GetAreasByCompany.isFetching
												? "Cargando áreas operacionales..."
												: "Seleccione un área operacional"
										}
										appearance="dark"
										value={field.value ?? ""}
										disabled={isSaving || isLoadingDetails}
										options={operationalAreaOptions}
										error={fieldState.error?.message}
										labelClassName={labelClassName}
										className={dropdownClassName}
										onChange={(value) => {
											const nextAreaId = value ? String(value) : "";
											setSelectedAreaId(nextAreaId);
											field.onChange(nextAreaId || null);
											setValue("cost_center_id", null);
											clearErrors(["area_id", "cost_center_id"]);
										}}
									/>
								)}
							/>
						)}

						{isOperational && (isEditMode || canChooseOperationalCostCenter) && (
							<Controller
								control={control}
								name="cost_center_id"
								rules={
									canChooseOperationalCostCenter
										? { required: "El centro de costo es obligatorio" }
										: undefined
								}
								render={({ field, fieldState }) => (
									<Dropdown
										label="Centro de costo"
										isRequired={canChooseOperationalCostCenter}
										placeholder={
											needsOperationalAreaSelection && !selectedAreaId
												? "Seleccione primero un área operacional"
												: isLoadingCostCenters
													? "Cargando centros de costo..."
													: "Seleccione un centro de costo"
										}
										appearance="dark"
										value={field.value ?? ""}
										disabled={
											isSaving ||
											isLoadingDetails ||
											isEditMode ||
											(needsOperationalAreaSelection && !selectedAreaId)
										}
										options={costCenterOptions}
										error={fieldState.error?.message}
										labelClassName={labelClassName}
										className={dropdownClassName}
										onChange={(value) => {
											field.onChange(value ? String(value) : null);
										}}
									/>
								)}
							/>
						)}
					</div>

					<Controller
						control={control}
						name="is_tax_exempt"
						render={({ field }) => (
							<Checkbox
								label="Producto exento de impuestos"
								checked={Boolean(field.value)}
								disabled={isSaving || isLoadingDetails || isReadOnly}
								onChange={(event) => field.onChange(event.target.checked)}
							/>
						)}
					/>

					<Textarea
						label="Descripción"
						placeholder="Descripción opcional del producto..."
						rows={4}
						className={`${inputClassName} resize-none`}
						labelClassName={labelClassName}
						disabled={isSaving || isLoadingDetails}
						{...register("description")}
						maxLength={500}
						enableCharacterCount
					/>

					{
						showStockConfig && (
							<Fragment>
								<SectionHeader
									title="Datos dentro del stock de inventario"
									subtitle="Define el stock mínimo y máximo que quieres mantener de este producto."
									headerClassName="text-[15px!]"
								/>

								<Alert
									type="warning"
									title="Alertas de stock"
									message="Recibirás una alerta cuando las existencias de este producto estén por debajo del stock mínimo configurado."
								/>

								<div className="grid grid-cols-1 gap-6 md:grid-cols-2">
									<InputText
										label="Stock mínimo"
										type="number"
										step="any"
										inputMode="decimal"
										min={0}
										placeholder="Ej: 37.85"
										isRequired
										error={errors.configuration_stock?.minimum_stock?.message}
										className={inputClassName}
										labelClassName={labelClassName}
										disabled={isSaving || isLoadingDetails}
										{...register("configuration_stock.minimum_stock", {
											required: "El stock mínimo es obligatorio.",
											setValueAs: toOptionalNumber,
											// Revalida el máximo cuando cambia el mínimo
											deps: ["configuration_stock.maximum_stock"],
											validate: (value) => {
												const number = toOptionalNumber(value);
												if (number === undefined || Number.isNaN(number))
													return "Ingrese un número válido.";
												if (number < 0)
													return "El stock mínimo no puede ser negativo.";
												return true;
											},
										})}
									/>

									<InputText
										label="Stock máximo"
										type="number"
										step="any"
										inputMode="decimal"
										min={0}
										placeholder="Ej: 113.55"
										isRequired
										error={errors.configuration_stock?.maximum_stock?.message}
										className={inputClassName}
										labelClassName={labelClassName}
										disabled={isSaving || isLoadingDetails}
										{...register("configuration_stock.maximum_stock", {
											required: "El stock máximo es obligatorio.",
											setValueAs: toOptionalNumber,
											validate: (value) => {
												const max = toOptionalNumber(value);

												if (max === undefined || Number.isNaN(max))
													return "Ingrese un número válido.";

												if (max < 0)
													return "El stock máximo no puede ser negativo.";

												const min = toOptionalNumber(
													getValues("configuration_stock.minimum_stock"),
												);

												if (min !== undefined && max < min)
													return "El stock máximo no puede ser menor al mínimo.";
												return true;
											},
										})}
									/>

									<InputText
										label="Stock disponible (opcional)"
										type="number"
										step="any"
										inputMode="decimal"
										min={0}
										placeholder="Ej: 71.95"
										error={errors.configuration_stock?.available_quantity?.message}
										className={inputClassName}
										labelClassName={labelClassName}
										disabled={isSaving || isLoadingDetails}
										{...register("configuration_stock.available_quantity", {
											setValueAs: toOptionalNumber,
										})}
									/>

									<InputText
										label="Costo promedio ponderado (opcional)"
										type="number"
										step="any"
										inputMode="decimal"
										min={0}
										placeholder="Ej: 168.40"
										error={errors.configuration_stock?.weighted_average_cost?.message}
										className={inputClassName}
										labelClassName={labelClassName}
										disabled={isSaving || isLoadingDetails || !availableStockValue}
										{...register("configuration_stock.weighted_average_cost", {
											setValueAs: toOptionalNumber,
											validate: (value) => {
												const available = toOptionalNumber(
													getValues("configuration_stock.available_quantity"),
												);
												const weighted = toOptionalNumber(value);
												if (
													available !== undefined &&
													(weighted === undefined || Number.isNaN(weighted))
												) {
													return "El costo promedio ponderado es obligatorio si ingresa stock disponible.";
												}
												return true;
											},
										})}
									/>
								</div>
							</Fragment>
						)
					}

					<CatalogLinkEditor
						title="Proveedores vinculados (opcional)"
						emptyLabel="No ha vinculado proveedores. Puede hacerlo ahora o más adelante."
						addButtonLabel="Agregar proveedor"
						entityLabel="Proveedor"
						entityPlaceholder="Proveedor"
						options={[]}
						unitMeasureOptions={unitMeasureOptions}
						isLoadingUnitMeasures={
							GetUnitMeasurements.isPending || GetUnitMeasurements.isFetching
						}
						items={supplierLinks}
						onChange={handleSupplierLinksChange}
						lockEntity
						hideUnitMeasure
						canRemove={!isEditMode}
						onAddClick={() => setIsSelectSupplierOpen(true)}
						disabled={isSaving || isLoadingDetails || isReadOnly}
					/>

					{submitError && (
						<Alert
							type="warning"
							title="No se pudo guardar"
							message={submitError}
						/>
					)}
					</ScrollArea>

					{!isReadOnly && (
						<div className="mt-2 shrink-0 border-t border-slate-200 pt-4 dark:border-neutral-700 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
							<Button
								type="button"
								size="giant"
								label="Cancelar"
								disabled={isSaving}
								className={secondaryButtonClassName}
								onClick={handleClose}
							/>
							<Button
								type="submit"
								size="giant"
								label={isEditMode ? "Actualizar producto" : "Guardar producto"}
								isLoading={isSaving}
								disabled={isSaving || isLoadingDetails}
								className={primaryButtonClassName}
							/>
						</div>
					)}

				</form>
			</Modal>

			<SelectSupplierModal
				isOpen={isSelectSupplierOpen}
				onClose={() => setIsSelectSupplierOpen(false)}
				onSelect={handleSelectSuppliers}
				selectionType="multiple"
				excludeSupplierIds={assignedSupplierIds}
			/>
		</>
	);
};