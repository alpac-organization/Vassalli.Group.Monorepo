import { useCallback, useMemo, useState } from "react";
import { m } from "framer-motion";
import { AnimatedAlertWrapper, Breadcrumb, Button } from "@alpac/design-system";
import { DollarSign, Tags } from "lucide-react";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import { useModulePageHeader } from "@app/shared/hooks/useModulePageHeader";
import { Loader } from "@app/shared/components/loaders/loader";
import { ConfirmModal } from "@app/shared/components/confirm-modal/confirm-modal";
import { ModulePageHeader } from "@app/shared/components/module-page-header/module-page-header";
import { useServices } from "@app/modules/services/ui/hooks/useServices";
import { ServicesTypeEnum } from "@app/modules/services/domain/enums/services-type.enum";
import type {
  ServicesCategoryDto,
  ServicesFiltersValues,
  ServicesCategoryFormValues,
  ChargeItemFormValues,
  ChargeItemDto,
} from "@app/modules/finance/ui/pages/services-management/services-management.types";
import { ServicesFilters } from "@app/modules/finance/ui/pages/services-management/components/services-filters/services-filters";
import { ServicesCategoryBlock } from "@app/modules/finance/ui/pages/services-management/components/services-category-block/services-category-block";
import { ServicesFormModal } from "@app/modules/finance/ui/pages/services-management/components/services-form-modal/services-form-modal";
import { ServicesDetailModal } from "@app/modules/finance/ui/pages/services-management/components/services-detail-modal/services-detail-modal";
import { ChargeItemFormModal } from "@app/modules/finance/ui/pages/services-management/components/charge-item-form-modal/charge-item-form-modal";
import { GeneralRateModal } from "@app/modules/finance/ui/pages/services-management/components/general-rate-modal/general-rate-modal";

const CHARGE_ITEMS_PAGE_SIZE = 10;
const initialFilters: ServicesFiltersValues = { search: "" };

export const ServicesManagement = () => {
  const { companyId, moduleCode } = useUserStore();
  const { alertState, handleRequestSuccess, handleRequestError, AlertComponent } = useAlertState();
  const { activeLogo, breadcrumbItems } = useModulePageHeader((baseUrl) => [
    { label: "Dashboard", url: `${baseUrl}/` },
    { label: "Gestión de servicios", url: `${baseUrl}/finance/services` },
  ]);
  const {
    GetServicesCategories,
    RegisterServicesCategory,
    DeleteServicesCategory,
    GetChargeItems,
    RegisterChargeItem,
    DeleteChargeItem,
  } = useServices();

  const [appliedFilters, setAppliedFilters] = useState<ServicesFiltersValues>(initialFilters);
  const [formOpen, setFormOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [chargeFormOpen, setChargeFormOpen] = useState(false);
  const [generalRateOpen, setGeneralRateOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteChargeOpen, setDeleteChargeOpen] = useState(false);
  const [selected, setSelected] = useState<ServicesCategoryDto | null>(null);
  const [selectedChargeItem, setSelectedChargeItem] = useState<ChargeItemDto | null>(null);
  const [chargeItemsPage, setChargeItemsPage] = useState(1);
  const [chargeItemsSearch, setChargeItemsSearch] = useState("");

  const queryPayload = useMemo(() => ({
    company_id: companyId,
    module_code: moduleCode,
  }), [companyId, moduleCode]);

  const servicesQuery = GetServicesCategories(queryPayload);
  const chargeItemsQuery = GetChargeItems({
    company_id: companyId,
    module_code: moduleCode,
    services_category_id: selected?.services_category_id ?? "",
    page_number: chargeItemsPage,
    page_size: CHARGE_ITEMS_PAGE_SIZE,
    search: chargeItemsSearch.trim() || undefined,
  }, { enabled: detailOpen && !!selected?.services_category_id });

  const allServices = useMemo(() => {
    const search = appliedFilters.search.trim().toLowerCase();
    const list = servicesQuery.data ?? [];
    if (!search) return list;
    return list.filter((s) =>
      s.name?.toLowerCase().includes(search) || s.code?.toLowerCase().includes(search),
    );
  }, [appliedFilters.search, servicesQuery.data]);

  const warehouseServices = useMemo(
    () => allServices.filter((s) => s.service_type === ServicesTypeEnum.Warehouse.stringValue),
    [allServices],
  );
  const agencyServices = useMemo(
    () => allServices.filter((s) => s.service_type === ServicesTypeEnum.Agency.stringValue),
    [allServices],
  );

  const chargeItems = chargeItemsQuery.data?.data ?? [];
  const chargeItemsTotal = chargeItemsQuery.data?.total ?? 0;

  const openCreate = useCallback(() => { setFormOpen(true); }, []);
  const openGeneralRate = useCallback(() => { setGeneralRateOpen(true); }, []);
  const closeGeneralRate = useCallback(() => { setGeneralRateOpen(false); }, []);
  const openDetail = useCallback((row: ServicesCategoryDto) => {
    setSelected(row);
    setChargeItemsPage(1);
    setChargeItemsSearch("");
    setDetailOpen(true);
  }, []);
  const openDelete = useCallback((row: ServicesCategoryDto) => { setSelected(row); setDeleteOpen(true); }, []);

  const closeForm = useCallback(() => setFormOpen(false), []);
  const closeDetail = useCallback(() => { setDetailOpen(false); setSelected(null); setChargeItemsPage(1); setChargeItemsSearch(""); }, []);
  const closeDelete = useCallback(() => { setDeleteOpen(false); setSelected(null); }, []);
  const openChargeCreate = useCallback(() => { setChargeFormOpen(true); }, []);
  const closeChargeCreate = useCallback(() => setChargeFormOpen(false), []);
  const openChargeDelete = useCallback((item: ChargeItemDto) => { setSelectedChargeItem(item); setDeleteChargeOpen(true); }, []);
  const closeChargeDelete = useCallback(() => { setDeleteChargeOpen(false); setSelectedChargeItem(null); }, []);

  const handleSubmitService = useCallback((values: ServicesCategoryFormValues) => {
    RegisterServicesCategory.mutate({
      company_id: companyId,
      module_code: moduleCode,
      service_type: values.service_type,
      code: values.code.trim(),
      name: values.name.trim(),
      description: values.description?.trim() || null,
    }, {
      onSuccess: () => { handleRequestSuccess("Servicio registrado correctamente."); closeForm(); },
      onError: (e) => handleRequestError(e?.error?.description ?? "No se pudo registrar el servicio."),
    });
  }, [RegisterServicesCategory, closeForm, companyId, handleRequestError, handleRequestSuccess, moduleCode]);

  const handleDeleteService = useCallback(() => {
    if (!selected?.services_category_id) return;
    DeleteServicesCategory.mutate({
      company_id: companyId,
      module_code: moduleCode,
      services_category_id: selected.services_category_id,
    }, {
      onSuccess: () => { handleRequestSuccess("Servicio eliminado correctamente."); closeDelete(); },
      onError: (e) => handleRequestError(e?.error?.description ?? "No se pudo eliminar el servicio."),
    });
  }, [DeleteServicesCategory, closeDelete, companyId, handleRequestError, handleRequestSuccess, moduleCode, selected]);

  const handleSubmitChargeItem = useCallback((values: ChargeItemFormValues) => {
    if (!selected?.services_category_id) return;
    RegisterChargeItem.mutate({
      company_id: companyId,
      module_code: moduleCode,
      services_category_id: selected.services_category_id,
      code: values.code.trim(),
      name: values.name.trim(),
      description: values.description?.trim() || null,
    }, {
      onSuccess: () => { handleRequestSuccess("Rubro registrado correctamente."); closeChargeCreate(); },
      onError: (e) => handleRequestError(e?.error?.description ?? "No se pudo registrar el rubro."),
    });
  }, [RegisterChargeItem, closeChargeCreate, companyId, handleRequestError, handleRequestSuccess, moduleCode, selected]);

  const handleDeleteChargeItem = useCallback(() => {
    if (!selected?.services_category_id || !selectedChargeItem?.charge_item_id) return;
    DeleteChargeItem.mutate({
      company_id: companyId,
      module_code: moduleCode,
      services_category_id: selected.services_category_id,
      charge_item_id: selectedChargeItem.charge_item_id,
    }, {
      onSuccess: () => { handleRequestSuccess("Rubro eliminado correctamente."); closeChargeDelete(); },
      onError: (e) => handleRequestError(e?.error?.description ?? "No se pudo eliminar el rubro."),
    });
  }, [DeleteChargeItem, closeChargeDelete, companyId, handleRequestError, handleRequestSuccess, moduleCode, selected, selectedChargeItem]);

  const handleApplyFilters = useCallback((filters: ServicesFiltersValues) => {
    setAppliedFilters(filters);
  }, []);

  const handleClearFilters = useCallback(() => {
    setAppliedFilters(initialFilters);
  }, []);

  const handleChargeItemsSearch = useCallback((value: string) => {
    setChargeItemsPage(1);
    setChargeItemsSearch(value);
  }, []);

  const isBusy = servicesQuery.isPending || RegisterServicesCategory.isPending || DeleteServicesCategory.isPending || RegisterChargeItem.isPending || DeleteChargeItem.isPending;

  return (
    <m.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.5 }}
      className="flex flex-col gap-4 sm:gap-6 min-w-0 w-full">
      {isBusy && <Loader title="Cargando servicios..." />}

      <Breadcrumb items={breadcrumbItems} />

      <ModulePageHeader
        title="Gestión de servicios"
        subtitle="Administra las categorías de servicios y sus rubros."
        activeLogo={activeLogo}
      >
        <Button type="button" size="giant" label="Tarifa general" icon={<DollarSign size={20} />} onClick={openGeneralRate}
          className="w-full! sm:w-auto! text-[15px]! rounded-md! bg-white! dark:bg-transparent! text-slate-700! dark:text-slate-200! border! border-slate-300! dark:border-slate-600!" />
        <Button type="button" size="giant" label="Registrar servicio" icon={<Tags size={20} />} onClick={openCreate}
          className="w-full! sm:w-auto! text-[15px]! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!" />
      </ModulePageHeader>

      <ServicesFilters onApply={handleApplyFilters} onClear={handleClearFilters} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ServicesCategoryBlock
          title={ServicesTypeEnum.Warehouse.label}
          data={warehouseServices}
          isFetching={servicesQuery.isFetching}
          onView={openDetail}
          onDelete={openDelete}
        />
        <ServicesCategoryBlock
          title={ServicesTypeEnum.Agency.label}
          data={agencyServices}
          isFetching={servicesQuery.isFetching}
          onView={openDetail}
          onDelete={openDelete}
        />
      </div>

      <ServicesFormModal
        isOpen={formOpen}
        onClose={closeForm}
        onSubmit={handleSubmitService}
        isSubmitting={RegisterServicesCategory.isPending}
      />

      <ServicesDetailModal
        isOpen={detailOpen}
        onClose={closeDetail}
        service={selected}
        isLoading={servicesQuery.isPending}
        chargeItems={chargeItems}
        chargeItemsTotal={chargeItemsTotal}
        chargeItemsPage={chargeItemsPage}
        chargeItemsPageSize={CHARGE_ITEMS_PAGE_SIZE}
        isChargeItemsLoading={chargeItemsQuery.isPending}
        chargeItemsSearch={chargeItemsSearch}
        onChargeItemsSearchChange={handleChargeItemsSearch}
        onChargeItemsPageChange={setChargeItemsPage}
        onAddChargeItem={openChargeCreate}
        onDeleteChargeItem={openChargeDelete}
      />

      <ChargeItemFormModal
        isOpen={chargeFormOpen}
        onClose={closeChargeCreate}
        onSubmit={handleSubmitChargeItem}
        isSubmitting={RegisterChargeItem.isPending}
      />

      <GeneralRateModal
        isOpen={generalRateOpen}
        onClose={closeGeneralRate}
        onSuccess={handleRequestSuccess}
        onError={handleRequestError}
      />

      <ConfirmModal isOpen={deleteOpen} type="DELETE" title={`¿Deseas eliminar el servicio "${selected?.name ?? ""}"?`}
        buttonActionLabel="Eliminar" buttonActionClass="bg-red-600! text-white!" buttonCancelClass="bg-white! dark:bg-transparent! text-slate-700! dark:text-slate-300! border! border-slate-300! dark:border-slate-600!"
        onClose={closeDelete} handleFinalAction={handleDeleteService} isLoading={DeleteServicesCategory.isPending} />

      <ConfirmModal isOpen={deleteChargeOpen} type="DELETE" title={`¿Deseas eliminar el rubro "${selectedChargeItem?.charge_item_name ?? ""}"?`}
        buttonActionLabel="Eliminar" buttonActionClass="bg-red-600! text-white!" buttonCancelClass="bg-white! dark:bg-transparent! text-slate-700! dark:text-slate-300! border! border-slate-300! dark:border-slate-600!"
        onClose={closeChargeDelete} handleFinalAction={handleDeleteChargeItem} isLoading={DeleteChargeItem.isPending} />

      <AnimatedAlertWrapper open={alertState?.open ?? false}>
        {AlertComponent}
      </AnimatedAlertWrapper>
    </m.div>
  );
};
