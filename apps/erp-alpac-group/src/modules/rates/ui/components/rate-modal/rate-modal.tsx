import { useCallback, useEffect, useMemo, useState } from "react";
import { Button, Checkbox, Dropdown, InputText, Modal, SelectionList } from "@alpac/design-system";
import { ChevronRight, DollarSign, PackagePlus, Plus, Trash2 } from "lucide-react";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useServices } from "@app/modules/services/ui/hooks/useServices";
import { useRates } from "@app/modules/rates/ui/hooks/useRates";
import { useProductPresentations } from "@app/modules/product-presentations/ui/hooks/useProductPresentations";
import { ServicesTypeEnum } from "@app/modules/services/domain/enums/services-type.enum";
import type { ServicesCategoryDto } from "@app/modules/services/domain/ApiContract/Responses/services-category-responses/get-services-categories.response";
import type { ChargeItemDto } from "@app/modules/services/domain/ApiContract/Responses/charge-item-responses/get-charge-items.response";
import type { RateDto } from "@app/modules/rates/domain/ApiContract/Responses/general-rates/get-general-rates.response";
import {
  BillingPeriodOptions,
  RateTypeOptions,
  ValorRateTypeEnum,
  ValorRateTypeOptions,
  type BillingPeriod,
  type RateType,
  type ValorRateType,
} from "@app/modules/rates/domain/enums/rate.enums";
import type { RateItemInput } from "@app/modules/rates/domain/ApiContract/Requests/general-rates/register-general-rates.request";
import type { RateModalProps, RateRowValue } from "@app/modules/rates/ui/components/rate-modal/rate-modal.types";

const fieldCls = "w-full! rounded-md! text-[13px]! bg-white! dark:bg-[#2a2f38]! border-slate-200! dark:border-neutral-600!";
const labelCls = "text-slate-500! dark:text-slate-400! text-[11px]!";

const emptyRow = (servicesCategoryId: string, chargeItemId: string): RateRowValue => ({
  services_category_id: servicesCategoryId,
  charge_item_id: chargeItemId,
  source_rate_id: "",
  product_presentation_id: "",
  rate_type: "",
  valor_type: "",
  billing_period: "",
  valid_to: "",
  usd_amount: "",
  nio_amount: "",
  percentage_value: "",
});

const toDateInput = (value?: string | null) => (value ? value.slice(0, 10) : "");
const toAmount = (value?: number | null) => (value == null ? "" : String(value));
const rateTypeLabel = (value: RateType) => RateTypeOptions.find((o) => o.value === value)?.label ?? value;
const valorTypeLabel = (value: ValorRateType) => ValorRateTypeOptions.find((o) => o.value === value)?.label ?? value;
const billingPeriodLabel = (value?: BillingPeriod | null) =>
  value ? BillingPeriodOptions.find((o) => o.value === value)?.label ?? value : "—";

const buildSourceOptionLabel = (rate: RateDto) => {
  const valor =
    rate.valor_type === ValorRateTypeEnum.Currency.stringValue
      ? [rate.usd_amount != null ? `USD ${toAmount(rate.usd_amount)}` : null, rate.nio_amount != null ? `NIO ${toAmount(rate.nio_amount)}` : null]
          .filter(Boolean)
          .join(" / ") || "Moneda"
      : rate.percentage_value != null
        ? `${toAmount(rate.percentage_value)}%`
        : "Porcentaje";
  const presentacion = rate.product_presentation_name ?? "Sin presentación";
  return `${rateTypeLabel(rate.rate_type)} · ${valor} · ${presentacion}`;
};

const toNullableNumber = (value: string) => {
  if (!value?.trim()) return null;
  const num = Number(value);
  return Number.isNaN(num) ? null : num;
};

type CategoryListProps = {
  title: string;
  categories: ServicesCategoryDto[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

const CategoryList = ({ title, categories, selectedId, onSelect }: CategoryListProps) => (
  <div className="flex flex-col gap-1">
    <p className="m-0! px-2! py-1! text-xs! font-semibold! uppercase tracking-wide text-slate-500 dark:text-slate-400">{title}</p>
    {categories.length === 0 ? (
      <p className="m-0! px-2! py-2! text-xs! text-slate-400 dark:text-slate-500">Sin categorías</p>
    ) : (
      categories.map((category) => {
        const active = selectedId === category.services_category_id;
        return (
          <button
            key={category.services_category_id}
            type="button"
            onClick={() => onSelect(category.services_category_id)}
            className={`flex w-full items-center justify-between gap-2 rounded-lg px-2 py-2 text-left text-sm transition-colors ${active
              ? "bg-alpac-primary-50 text-alpac-primary-700 dark:bg-alpac-primary-900/30 dark:text-alpac-primary-300"
              : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-neutral-800"
              }`}
          >
            <span className="min-w-0 truncate">
              <span className="font-medium">{category.code}</span>
              <span className="text-slate-400 dark:text-slate-500"> - </span>
              <span>{category.name}</span>
            </span>
            <ChevronRight size={16} className={`shrink-0 ${active ? "text-alpac-primary-500" : "text-slate-400"}`} />
          </button>
        );
      })
    )}
  </div>
);

type DraftRow = RateRowValue & { draft_id: string };

const makeDraft = (servicesCategoryId: string, chargeItemId: string): DraftRow => ({
  draft_id: `${chargeItemId}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  ...emptyRow(servicesCategoryId, chargeItemId),
});

export const RateModal = ({ isOpen, onClose, onSuccess, onError, customerId }: RateModalProps) => {
  const { companyId, moduleCode } = useUserStore();
  const { GetServicesCategories, GetChargeItems } = useServices();
  const { RegisterRates, GetRates } = useRates();
  const { GetProductPresentations, RegisterProductPresentations } = useProductPresentations();

  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [draftsByChargeItem, setDraftsByChargeItem] = useState<Record<string, DraftRow[]>>({});
  const [isPresentationFormOpen, setIsPresentationFormOpen] = useState(false);
  const [presentationItems, setPresentationItems] = useState<string[]>([""]);
  const [tgPickerChargeItemId, setTgPickerChargeItemId] = useState<string | null>(null);
  const [tgSelection, setTgSelection] = useState<string[]>([]);

  const hasDraftValues = useMemo(() => {
    return Object.values(draftsByChargeItem).some((rows) =>
      rows.some((row) =>
        Boolean(
          row.rate_type ||
            row.valor_type ||
            row.usd_amount ||
            row.nio_amount ||
            row.percentage_value ||
            row.billing_period ||
            row.valid_to ||
            row.source_rate_id ||
            row.product_presentation_id,
        ),
      ),
    );
  }, [draftsByChargeItem]);

  const categoriesQuery = GetServicesCategories(
    { company_id: companyId, module_code: moduleCode },
    { enabled: isOpen && !!companyId && !!moduleCode },
  );
  const presentationsQuery = GetProductPresentations(
    { company_id: companyId, module_code: moduleCode },
    { enabled: isOpen && !!companyId && !!moduleCode },
  );

  const categories = categoriesQuery.data ?? [];
  const warehouseCategories = useMemo(
    () => categories.filter((c) => c.service_type === ServicesTypeEnum.Warehouse.stringValue),
    [categories],
  );
  const agencyCategories = useMemo(
    () => categories.filter((c) => c.service_type === ServicesTypeEnum.Agency.stringValue),
    [categories],
  );

  const selectedCategory = useMemo(
    () => categories.find((c) => c.services_category_id === selectedCategoryId) ?? null,
    [categories, selectedCategoryId],
  );

  const chargeItemsQuery = GetChargeItems(
    {
      company_id: companyId,
      module_code: moduleCode,
      services_category_id: selectedCategoryId ?? "",
      page_number: 1,
      page_size: 100,
    },
    { enabled: isOpen && !!selectedCategoryId },
  );

  const generalRatesQuery = GetRates(
    {
      company_id: companyId,
      module_code: moduleCode,
      customer_id: customerId ?? null,
      services_category_id: selectedCategoryId ?? undefined,
    },
    { enabled: isOpen && !!selectedCategoryId },
  );

  const sourceGeneralRatesQuery = GetRates(
    {
      company_id: companyId,
      module_code: moduleCode,
      customer_id: null,
      services_category_id: selectedCategoryId ?? undefined,
    },
    { enabled: isOpen && !!selectedCategoryId && !!customerId },
  );

  const chargeItems = chargeItemsQuery.data?.data ?? [];
  const generalRates = generalRatesQuery.data ?? [];
  const sourceGeneralRates = sourceGeneralRatesQuery.data ?? [];

  const sourceOptionsByChargeItem = useMemo(() => {
    const map = new Map<string, RateDto[]>();
    for (const rate of sourceGeneralRates) {
      const list = map.get(rate.charge_item_id) ?? [];
      list.push(rate);
      map.set(rate.charge_item_id, list);
    }
    return map;
  }, [sourceGeneralRates]);

  const presentationOptions = useMemo(
    () => (presentationsQuery.data ?? []).map((p) => ({ value: p.product_presentation_id, label: p.name })),
    [presentationsQuery.data],
  );

  const existingRatesByChargeItem = useMemo(() => {
    const map = new Map<string, RateDto[]>();
    for (const rate of generalRates) {
      const list = map.get(rate.charge_item_id) ?? [];
      list.push(rate);
      map.set(rate.charge_item_id, list);
    }
    return map;
  }, [generalRates]);

  useEffect(() => {
    if (!isOpen) {
      setSelectedCategoryId(null);
      setDraftsByChargeItem({});
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || selectedCategoryId) return;
    const first = warehouseCategories[0]?.services_category_id ?? agencyCategories[0]?.services_category_id ?? null;
    if (first) setSelectedCategoryId(first);
  }, [agencyCategories, isOpen, selectedCategoryId, warehouseCategories]);



  // No se crean drafts automáticamente: las tarifas existentes se muestran en texto plano
  // y los campos de creación solo aparecen al pulsar "Agregar tarifa/variante".

  const addDraft = useCallback((chargeItemId: string) => {
    if (!selectedCategoryId) return;
    setDraftsByChargeItem((prev) => ({
      ...prev,
      [chargeItemId]: [...(prev[chargeItemId] ?? []), makeDraft(selectedCategoryId, chargeItemId)],
    }));
  }, [selectedCategoryId]);

  const removeDraft = useCallback((chargeItemId: string, draftId: string) => {
    setDraftsByChargeItem((prev) => ({
      ...prev,
      [chargeItemId]: (prev[chargeItemId] ?? []).filter((d) => d.draft_id !== draftId),
    }));
  }, []);

  const updateDraft = useCallback((chargeItemId: string, draftId: string, patch: Partial<RateRowValue>) => {
    setDraftsByChargeItem((prev) => ({
      ...prev,
      [chargeItemId]: (prev[chargeItemId] ?? []).map((d) => (d.draft_id === draftId ? { ...d, ...patch } : d)),
    }));
  }, []);

  const addDraftsFromGeneralRates = useCallback(
    (chargeItemId: string, rates: RateDto[]) => {
      if (!selectedCategoryId || rates.length === 0) return;
      setDraftsByChargeItem((prev) => {
        const next = [...(prev[chargeItemId] ?? [])];
        for (const rate of rates) {
          next.push({
            draft_id: `${chargeItemId}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            ...emptyRow(selectedCategoryId, chargeItemId),
            source_rate_id: rate.rate_id,
            product_presentation_id: rate.product_presentation_id ?? "",
            rate_type: rate.rate_type,
            valor_type: rate.valor_type,
            billing_period: rate.billing_period ?? "",
            valid_to: toDateInput(rate.valid_to),
            usd_amount: toAmount(rate.usd_amount),
            nio_amount: toAmount(rate.nio_amount),
            percentage_value: toAmount(rate.percentage_value),
          });
        }
        return { ...prev, [chargeItemId]: next };
      });
    },
    [selectedCategoryId],
  );

  const handleValorTypeChange = useCallback((chargeItemId: string, draftId: string, value: string | null) => {
    const valorType = (value ?? "") as ValorRateType | "";
    setDraftsByChargeItem((prev) => ({
      ...prev,
      [chargeItemId]: (prev[chargeItemId] ?? []).map((d) => {
        if (d.draft_id !== draftId) return d;
        return {
          ...d,
          valor_type: valorType,
          usd_amount: valorType === ValorRateTypeEnum.Percentage.stringValue ? "" : d.usd_amount,
          nio_amount: valorType === ValorRateTypeEnum.Percentage.stringValue ? "" : d.nio_amount,
          percentage_value: valorType === ValorRateTypeEnum.Currency.stringValue ? "" : d.percentage_value,
        };
      }),
    }));
  }, []);

  const buildPayloadRates = (): RateItemInput[] | null => {
    const result: RateItemInput[] = [];

    for (const drafts of Object.values(draftsByChargeItem)) {
      for (const row of drafts) {
        const hasAny = row.rate_type || row.valor_type || row.usd_amount || row.nio_amount || row.percentage_value || row.billing_period || row.valid_to || row.product_presentation_id;
        if (!hasAny) continue;

        if (!row.services_category_id || !row.charge_item_id || !row.rate_type || !row.valor_type) {
          onError("Completa categoría, rubro, tipo de tarifa y tipo de valor en las filas que estés configurando.");
          return null;
        }

        if (row.valor_type === ValorRateTypeEnum.Currency.stringValue && !row.usd_amount && !row.nio_amount) {
          onError("En tarifas de tipo Moneda debes indicar USD o NIO.");
          return null;
        }

        if (row.valor_type === ValorRateTypeEnum.Percentage.stringValue) {
          const pct = toNullableNumber(row.percentage_value);
          if (pct == null || pct < 0 || pct > 100) {
            onError("El porcentaje debe estar entre 0 y 100.");
            return null;
          }
        }

        result.push({
          source_rate_id: row.source_rate_id || null,
          services_category_id: row.services_category_id,
          charge_item_id: row.charge_item_id,
          product_presentation_id: row.product_presentation_id || null,
          rate_type: row.rate_type as RateType,
          valor_type: row.valor_type as ValorRateType,
          billing_period: (row.billing_period as BillingPeriod) || null,
          valid_to: row.valid_to ? new Date(`${row.valid_to}T00:00:00.000Z`).toISOString() : null,
          usd_amount: toNullableNumber(row.usd_amount),
          nio_amount: toNullableNumber(row.nio_amount),
          percentage_value: toNullableNumber(row.percentage_value),
        });
      }
    }

    if (result.length === 0) {
      onError("Configura al menos una tarifa antes de guardar.");
      return null;
    }

    return result;
  };

  const handleSubmit = () => {
    const rates = buildPayloadRates();
    if (!rates) return;

    RegisterRates.mutate(
      { company_id: companyId, module_code: moduleCode, customer_id: customerId ?? null, rates },
      {
        onSuccess: () => {
          onSuccess("Tarifas generales registradas correctamente.");
          if (selectedCategoryId) {
            setDraftsByChargeItem((prev) => {
              const next = { ...prev };
              for (const item of chargeItems) next[item.charge_item_id] = [];
              return next;
            });
          }
        },
        onError: (error) => {
          onError(error?.error?.description ?? "No se pudieron registrar las tarifas generales.");
        },
      },
    );
  };

  const renderExistingRate = (rate: RateDto) => {
    const valueLabel =
      rate.valor_type === ValorRateTypeEnum.Currency.stringValue
        ? [rate.usd_amount != null ? `USD ${toAmount(rate.usd_amount)}` : null, rate.nio_amount != null ? `NIO ${toAmount(rate.nio_amount)}` : null].filter(Boolean).join(" / ") || "—"
        : rate.percentage_value != null ? `${toAmount(rate.percentage_value)}%` : "—";

    return (
      <div key={rate.rate_id} className="grid grid-cols-2 gap-2 rounded-lg border border-emerald-200 bg-emerald-50/60 p-2 dark:border-emerald-900/40 dark:bg-emerald-900/10 xl:grid-cols-7">
        <div><p className="m-0! text-[11px]! text-slate-500">Tipo tarifa</p><p className="m-0! text-xs! font-medium text-slate-800 dark:text-slate-100">{rateTypeLabel(rate.rate_type)}</p></div>
        <div><p className="m-0! text-[11px]! text-slate-500">Tipo valor</p><p className="m-0! text-xs! font-medium text-slate-800 dark:text-slate-100">{valorTypeLabel(rate.valor_type)}</p></div>
        <div><p className="m-0! text-[11px]! text-slate-500">Período</p><p className="m-0! text-xs! text-slate-800 dark:text-slate-100">{billingPeriodLabel(rate.billing_period)}</p></div>
        <div><p className="m-0! text-[11px]! text-slate-500">Vigente hasta</p><p className="m-0! text-xs! text-slate-800 dark:text-slate-100">{toDateInput(rate.valid_to) || "—"}</p></div>
        <div><p className="m-0! text-[11px]! text-slate-500">Valor</p><p className="m-0! text-xs! text-slate-800 dark:text-slate-100">{valueLabel}</p></div>
        <div><p className="m-0! text-[11px]! text-slate-500">Presentación</p><p className="m-0! text-xs! text-slate-800 dark:text-slate-100">{rate.product_presentation_name ?? "—"}</p></div>
        <div className="flex items-end"><span className="rounded-md bg-emerald-100 px-2 py-1 text-[11px] font-medium text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">Configurada</span></div>
      </div>
    );
  };

  const renderDraftRow = (item: ChargeItemDto, draft: DraftRow, index: number, total: number) => {
    const isCurrency = draft.valor_type === ValorRateTypeEnum.Currency.stringValue;
    const isPercentage = draft.valor_type === ValorRateTypeEnum.Percentage.stringValue;

    return (
      <div key={draft.draft_id} className="rounded-lg border border-slate-200 bg-white p-2 dark:border-neutral-700 dark:bg-[#2a2f38]/40">
        <div className="mb-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">Nueva tarifa {total > 1 ? `#${index + 1}` : ""}</span>
          </div>
          {total >= 1 && (
            <button type="button" onClick={() => removeDraft(item.charge_item_id, draft.draft_id)} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20">
              <Trash2 size={12} /> Quitar
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2 xl:grid-cols-8">
          <Dropdown
            label="Tipo tarifa"
            options={RateTypeOptions}
            value={draft.rate_type || null}
            onChange={(v) => updateDraft(item.charge_item_id, draft.draft_id, { rate_type: (v ?? "") as RateType | "" })}
            className={fieldCls}
            labelClassName={labelCls}
            valueClassName="text-black! dark:text-white!"
            menuClassName="w-auto! max-w-[340px]!"
            menuWidth={300}
          />
          <Dropdown
            label="Tipo valor"
            options={ValorRateTypeOptions}
            value={draft.valor_type || null}
            onChange={(v) => handleValorTypeChange(item.charge_item_id, draft.draft_id, v as string | null)}
            className={fieldCls}
            labelClassName={labelCls}
            valueClassName="text-black! dark:text-white!"
            menuClassName="w-auto! max-w-[340px]!"
            menuWidth={300}
          />
          <Dropdown
            label="Período"
            options={BillingPeriodOptions}
            value={draft.billing_period || null}
            onChange={(v) => updateDraft(item.charge_item_id, draft.draft_id, { billing_period: (v ?? "") as BillingPeriod | "" })}
            className={fieldCls}
            labelClassName={labelCls}
            valueClassName="text-black! dark:text-white!"
            menuClassName="w-auto! max-w-[340px]!"
            menuWidth={300}
          />
          <InputText
            label="Vigente hasta"
            type="date"
            value={draft.valid_to}
            onChange={(e) => updateDraft(item.charge_item_id, draft.draft_id, { valid_to: e.target.value })}
            className={fieldCls}
            labelClassName={labelCls}
          />
          <InputText
            label="USD"
            type="number"
            min="0"
            step="0.01"
            placeholder="0.00"
            value={draft.usd_amount}
            disabled={!isCurrency}
            onChange={(e) => updateDraft(item.charge_item_id, draft.draft_id, { usd_amount: e.target.value })}
            className={fieldCls}
            labelClassName={labelCls}
          />
          <InputText
            label="NIO"
            type="number"
            min="0"
            step="0.01"
            placeholder="0.00"
            value={draft.nio_amount}
            disabled={!isCurrency}
            onChange={(e) => updateDraft(item.charge_item_id, draft.draft_id, { nio_amount: e.target.value })}
            className={fieldCls}
            labelClassName={labelCls}
          />
          <InputText
            label="%"
            type="number"
            min="0"
            max="100"
            step="0.01"
            placeholder="0.00"
            value={draft.percentage_value}
            disabled={!isPercentage}
            onChange={(e) => updateDraft(item.charge_item_id, draft.draft_id, { percentage_value: e.target.value })}
            className={fieldCls}
            labelClassName={labelCls}
          />
          <Dropdown
            label="Presentación"
            options={presentationOptions}
            value={draft.product_presentation_id || null}
            onChange={(v) => updateDraft(item.charge_item_id, draft.draft_id, { product_presentation_id: (v as string) ?? "" })}
            className={fieldCls}
            labelClassName={labelCls}
            valueClassName="text-black! dark:text-white!"
            menuClassName="w-auto! max-w-[340px]!"
            menuWidth={300}
            placeholder="Ninguna"
          />
        </div>
        {isCurrency && (
          <p className="m-0! mt-2! text-[11px]! text-slate-500 dark:text-slate-400">Puedes ingresar USD o NIO. El sistema calcula el faltante con la tasa oficial.</p>
        )}
      </div>
    );
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="4xl"
      variant="default"
      title=""
      panelClassName="max-w-[1400px]! rounded-2xl! overflow-hidden"
      contentClassName="px-0!"
    >
      <div className="flex max-h-[calc(100dvh-2rem)] flex-col">
        <div className="flex items-center gap-4 border-b border-slate-200 px-8 py-6 dark:border-neutral-700">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-alpac-primary-100 text-alpac-primary-700 dark:bg-alpac-primary-900/40 dark:text-alpac-primary-300">
            <DollarSign size={28} strokeWidth={1.8} />
          </div>
          <div className="flex min-w-0 flex-1 items-start justify-between gap-4">
            <div className="min-w-0">
              <h2 className="m-0! text-[26px]! font-semibold! tracking-tight text-slate-900 dark:text-white">
                {customerId ? "Tarifas del cliente" : "Tarifa general"}
              </h2>
              <p className="m-0! mt-1! text-sm! text-slate-500 dark:text-slate-400">Selecciona una categoría y configura tarifas por rubro.</p>
            </div>
            <Button
              type="button"
              size="small"
              label="Nueva presentación"
              icon={<PackagePlus size={16} />}
              onClick={() => setIsPresentationFormOpen(true)}
              className="shrink-0! bg-white! dark:bg-transparent! text-slate-700! dark:text-slate-200! border! border-slate-300! dark:border-neutral-600!"
            />
          </div>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden lg:grid-cols-[280px_minmax(0,1fr)]">
          <aside className="flex min-h-0 flex-col gap-4 overflow-y-auto border-b border-slate-200 px-4 py-4 dark:border-neutral-700 lg:border-b-0 lg:border-r">
            <CategoryList
              title="Almacén"
              categories={warehouseCategories}
              selectedId={selectedCategoryId}
              onSelect={setSelectedCategoryId}
            />
            <div className="border-t border-slate-200 dark:border-neutral-700" />
            <CategoryList
              title="Agencia"
              categories={agencyCategories}
              selectedId={selectedCategoryId}
              onSelect={setSelectedCategoryId}
            />
          </aside>

          <section className="min-h-0 overflow-auto px-6 py-4">
            {!selectedCategory ? (
              <div className="flex h-full items-center justify-center py-12 text-sm text-slate-500 dark:text-slate-400">Selecciona una categoría.</div>
            ) : chargeItemsQuery.isPending ? (
              <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">Cargando rubros...</div>
            ) : chargeItems.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">Esta categoría no tiene rubros.</div>
            ) : (
              <div className="flex min-w-[980px] flex-col gap-3">
                {chargeItems.map((item) => {
                  const existing = existingRatesByChargeItem.get(item.charge_item_id) ?? [];
                  const drafts = draftsByChargeItem[item.charge_item_id] ?? [];
                  return (
                    <div
                      key={item.charge_item_id}
                      className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 p-3 dark:border-neutral-700 xl:grid-cols-[240px_minmax(0,1fr)]"
                    >
                      <div className="min-w-0">
                        <p className="m-0! mt-1! text-sm! font-medium! text-slate-800 dark:text-slate-100">{item.charge_item_code}</p>
                        <p className="m-0! text-sm! text-slate-600 dark:text-slate-300">{item.charge_item_name}</p>
                        {item.description ? <p className="m-0! mt-1! text-xs! text-slate-400 dark:text-slate-500">{item.description}</p> : null}
                        <div className="mt-3 flex items-center gap-3">
                          <Button
                            type="button"
                            size="small"
                            label={existing.length > 0 ? "Agregar variante" : "Agregar tarifa"}
                            icon={<Plus size={14} />}
                            onClick={() => addDraft(item.charge_item_id)}
                            className="bg-white! dark:bg-transparent! text-slate-700! dark:text-slate-200! border! border-slate-300! dark:border-neutral-600!"
                          />
                          {customerId && drafts.length > 0 && (
                            <Checkbox
                              label="TG"
                              checked={false}
                              onChange={() => {
                                setTgSelection([]);
                                setTgPickerChargeItemId(item.charge_item_id);
                              }}
                              labelClassName="text-[12px]! font-semibold!"
                              className="py-0.5!"
                            />
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        {generalRatesQuery.isPending ? (
                          <p className="m-0! text-xs! text-slate-500 dark:text-slate-400">Cargando tarifas...</p>
                        ) : null}
                        {existing.map(renderExistingRate)}
                        {existing.length === 0 && drafts.length === 0 && !generalRatesQuery.isPending ? (
                          <p className="m-0! text-xs! text-slate-500 dark:text-slate-400">Sin tarifa. Agrega una tarifa.</p>
                        ) : null}
                      </div>

                      {drafts.length > 0 && (
                        <div className="col-span-full flex w-full! flex-col gap-3">
                          {drafts.map((draft, index) => renderDraftRow(item, draft, index, drafts.length))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-200 px-8 py-4 dark:border-neutral-700">
          <Button
            type="button"
            size="giant"
            label="Cancelar"
            onClick={onClose}
            className="w-full sm:w-auto! text-[15px]! rounded-xl! bg-white! dark:bg-transparent! text-slate-700! dark:text-slate-200! border! border-slate-300! dark:border-neutral-600!"
          />
          <Button
            type="button"
            size="giant"
            label="Guardar tarifas"
            disabled={!hasDraftValues}
            isLoading={RegisterRates.isPending}
            onClick={handleSubmit}
            className="w-full sm:w-auto! text-[15px]! rounded-xl! bg-alpac-primary-500! hover:bg-alpac-primary-600! dark:bg-alpac-primary-700! text-white!"
          />
        </div>
      </div>
      {isPresentationFormOpen && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/40 px-4" onClick={() => setIsPresentationFormOpen(false)}>
          <div
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-neutral-700 dark:bg-[#2a2f38]"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="m-0! text-lg! font-semibold! text-slate-900 dark:text-white">Nueva presentación</h3>
            <p className="m-0! mt-1! mb-4! text-sm! text-slate-500 dark:text-slate-400">
              Registra una o varias presentaciones de producto.
            </p>
            <div className="flex flex-col gap-2">
              {presentationItems.map((name, index) => (
                <div key={index} className="flex items-center gap-2">
                  <InputText
                    label={index === 0 ? "Nombre" : ""}
                    value={name}
                    onChange={(e) => {
                      const next = [...presentationItems];
                      next[index] = e.target.value;
                      setPresentationItems(next);
                    }}
                    placeholder="Ej. Arroz Blanco Granel 25Kg"
                    className={fieldCls}
                    labelClassName={labelCls}
                    autoFocus={index === 0 && presentationItems.length === 1}
                  />
                  {presentationItems.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setPresentationItems((prev) => prev.filter((_, i) => i !== index))}
                      className="mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-slate-300 text-slate-500 hover:bg-red-50 hover:text-red-600 dark:border-neutral-600 dark:text-slate-300 dark:hover:bg-red-900/20"
                      aria-label="Quitar presentación"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              ))}
              <Button
                type="button"
                size="small"
                label="Agregar presentación"
                icon={<Plus size={14} />}
                onClick={() => setPresentationItems((prev) => [...prev, ""])}
                className="bg-white! dark:bg-transparent! text-slate-700! dark:text-slate-200! border! border-slate-300! dark:border-neutral-600!"
              />
            </div>
            <div className="mt-5 flex justify-end gap-3">
              <Button
                type="button"
                size="giant"
                label="Cancelar"
                onClick={() => setIsPresentationFormOpen(false)}
                className="w-full sm:w-auto! text-[15px]! rounded-xl! bg-white! dark:bg-transparent! text-slate-700! dark:text-slate-200! border! border-slate-300! dark:border-neutral-600!"
              />
              <Button
                type="button"
                size="giant"
                label="Crear presentación"
                isLoading={RegisterProductPresentations.isPending}
                onClick={() => {
                  const names = presentationItems.map((name) => name.trim()).filter(Boolean);

                  if (names.length === 0) {
                    onError("Ingresa al menos un nombre de presentación.");
                    return;
                  }

                  RegisterProductPresentations.mutate(
                    {
                      company_id: companyId,
                      module_code: moduleCode,
                      presentations: names.map((name) => ({ name })),
                    },
                    {
                      onSuccess: () => {
                        onSuccess(
                          names.length > 1
                            ? "Presentaciones registradas correctamente."
                            : "Presentación registrada correctamente.",
                        );
                        setPresentationItems([""]);
                        setIsPresentationFormOpen(false);
                      },
                      onError: (error) => {
                        onError(error?.error?.description ?? "No se pudieron registrar las presentaciones.");
                      },
                    },
                  );
                }}
                className="w-full sm:w-auto! text-[15px]! rounded-xl! bg-alpac-primary-500! hover:bg-alpac-primary-600! dark:bg-alpac-primary-700! text-white!"
              />
            </div>
          </div>
        </div>
      )}
      {tgPickerChargeItemId && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/40 px-4" onClick={() => setTgPickerChargeItemId(null)}>
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-neutral-700 dark:bg-[#2a2f38]"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="m-0! text-lg! font-semibold! text-slate-900 dark:text-white">
              Tarifas Generales de {chargeItems.find((c) => c.charge_item_id === tgPickerChargeItemId)?.charge_item_name ?? ""}
            </h3>
            <p className="m-0! mt-1! mb-4! text-sm! text-slate-500 dark:text-slate-400">
              Selecciona una o varias para agregarlas como nuevas tarifas.
            </p>
            <SelectionList
              items={(sourceOptionsByChargeItem.get(tgPickerChargeItemId) ?? []).map((rate) => ({
                value: rate.rate_id,
                label: buildSourceOptionLabel(rate),
              }))}
              value={tgSelection}
              onChange={(next) => setTgSelection(next.map(String))}
              className="max-h-[320px]"
              emptyMessage="Este rubro no tiene tarifas generales."
            />
            <div className="mt-5 flex justify-end gap-3">
              <Button
                type="button"
                size="giant"
                label="Cancelar"
                onClick={() => setTgPickerChargeItemId(null)}
                className="w-full sm:w-auto! text-[15px]! rounded-xl! bg-white! dark:bg-transparent! text-slate-700! dark:text-slate-200! border! border-slate-300! dark:border-neutral-600!"
              />
              <Button
                type="button"
                size="giant"
                label={`Agregar ${tgSelection.length || ""} seleccionada(s)`.trim()}
                disabled={tgSelection.length === 0}
                onClick={() => {
                  const selected = (sourceOptionsByChargeItem.get(tgPickerChargeItemId) ?? []).filter((rate) =>
                    tgSelection.includes(rate.rate_id),
                  );
                  if (selected.length > 0) {
                    addDraftsFromGeneralRates(tgPickerChargeItemId, selected);
                  }
                  setTgSelection([]);
                  setTgPickerChargeItemId(null);
                }}
                className="w-full sm:w-auto! text-[15px]! rounded-xl! bg-alpac-primary-500! hover:bg-alpac-primary-600! dark:bg-alpac-primary-700! text-white!"
              />
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
};
