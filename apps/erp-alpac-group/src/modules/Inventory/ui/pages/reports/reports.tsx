import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import {
  Breadcrumb,
  Button,
  SectionHeader,
  TabHeader,
  useTheme,
} from "@alpac/design-system";

import { StockDailyReportModal } from "@app/modules/Inventory/ui/pages/reports/stock-daily/stock-daily-report-modal";
import { OutputsByEquipmentReportModal } from "@app/modules/Inventory/ui/pages/reports/outputs-by-equipment/outputs-by-equipment-report-modal";
import { OutputsDetailByEquipmentReportModal } from "@app/modules/Inventory/ui/pages/reports/outputs-detail-by-equipment/outputs-detail-by-equipment-report-modal";
import { OutputsConsolidatedByEquipmentReportModal } from "@app/modules/Inventory/ui/pages/reports/outputs-consolidated-by-equipment/outputs-consolidated-by-equipment-report-modal";
import { InventoryPeriodReportModal } from "@app/modules/Inventory/ui/pages/reports/inventory-period/inventory-period-report-modal";
import { InventoryMovementReportModal } from "@app/modules/Inventory/ui/pages/reports/inventory-movements/inventory-movement-report-modal";
import { InventoryTurnoverReportModal } from "@app/modules/Inventory/ui/pages/reports/inventory-turnover/inventory-turnover-report-modal";
import { KardexReportModal } from "@app/modules/Inventory/ui/pages/reports/kardex/kardex-report-modal";

import { useBaseUrl } from "@app/shared/hooks/useBaseUrl";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useCompanyStore } from "@app/shared/stores/useCompanyStore";
import { RoleEnum } from "@app/core/enums/role.enum";

import {
  REPORT_CATALOG,
  REPORT_CATEGORIES,
  REPORT_CATEGORY_ORDER,
} from "./reports.constants";
import type { ReportCatalogItem, ReportCategoryId } from "./reports.types";

export const Reports = function () {
  const navigate = useNavigate();
  const { baseUrl } = useBaseUrl();
  const { moduleBasePath, role } = useUserStore();
  const canAccessPhysicalCount =
    role === RoleEnum.ADMINISTRATOR || role === RoleEnum.MANAGER;
  const { urlImage, neutralUrlImage } = useCompanyStore();
  const { theme } = useTheme();
  const { AlertComponent } = useAlertState();

  const activeLogo = theme === "dark" ? neutralUrlImage : urlImage;

  const [activeCategory, setActiveCategory] =
    useState<ReportCategoryId>("existences");

  const [isStockDailyModalOpen, setIsStockDailyModalOpen] = useState(false);
  const [isOutputsByEquipmentModalOpen, setIsOutputsByEquipmentModalOpen] =
    useState(false);
  const [
    isOutputsDetailByEquipmentModalOpen,
    setIsOutputsDetailByEquipmentModalOpen,
  ] = useState(false);
  const [
    isOutputsConsolidatedByEquipmentModalOpen,
    setIsOutputsConsolidatedByEquipmentModalOpen,
  ] = useState(false);
  const [isInventoryPeriodModalOpen, setIsInventoryPeriodModalOpen] =
    useState(false);
  const [isInventoryMovementModalOpen, setIsInventoryMovementModalOpen] =
    useState(false);
  const [isInventoryTurnoverModalOpen, setIsInventoryTurnoverModalOpen] =
    useState(false);
  const [isKardexModalOpen, setIsKardexModalOpen] = useState(false);

  const openReportBySlug: Record<string, () => void> = {
    "stock-daily": () => setIsStockDailyModalOpen(true),
    "inventory-period": () => setIsInventoryPeriodModalOpen(true),
    "physical-count": () =>
      navigate(`${baseUrl}/${moduleBasePath}/reports-management/physical-count`),
    kardex: () => setIsKardexModalOpen(true),
    "inventory-movements": () => setIsInventoryMovementModalOpen(true),
    "inventory-turnover": () => setIsInventoryTurnoverModalOpen(true),
    "outputs-by-equipment": () => setIsOutputsByEquipmentModalOpen(true),
    "outputs-detail-by-equipment": () =>
      setIsOutputsDetailByEquipmentModalOpen(true),
    "outputs-consolidated-by-equipment": () =>
      setIsOutputsConsolidatedByEquipmentModalOpen(true),
  };

  const handleTriggerReport = (report: ReportCatalogItem) => {
    if (!report.isAvailable) return;
    const handler = openReportBySlug[report.slug];
    if (handler) {
      handler();
    }
  };

  const visibleCatalog = useMemo(
    () =>
      REPORT_CATALOG.filter(
        (item) => item.slug !== "physical-count" || canAccessPhysicalCount,
      ),
    [canAccessPhysicalCount],
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<ReportCategoryId, number> = {
      existences: 0,
      movements: 0,
      "equipment-outputs": 0,
    };

    for (const item of visibleCatalog) {
      counts[item.categoryId] += 1;
    }

    return counts;
  }, [visibleCatalog]);

  const categoryTabs = useMemo(
    () =>
      REPORT_CATEGORY_ORDER.map((categoryId) => ({
        id: categoryId,
        label: `${REPORT_CATEGORIES[categoryId].tabLabel} (${categoryCounts[categoryId]})`,
      })),
    [categoryCounts],
  );

  const filteredReports = useMemo(
    () => visibleCatalog.filter((item) => item.categoryId === activeCategory),
    [activeCategory, visibleCatalog],
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex min-w-0 justify-start overflow-x-auto">
        <Breadcrumb
          items={[
            {
              label: "Dashboard",
              url: `${baseUrl}/`,
              onClick: (url) => navigate(url),
            },
            {
              label: "Gestión de Reportes",
              url: `${baseUrl}/${moduleBasePath}/reports-management`,
              onClick: (url) => navigate(url),
            },
          ]}
        />
      </div>

      <div className="flex min-w-0 flex-row items-start justify-between gap-4 sm:items-center">
        <div className="flex min-w-0 flex-1 flex-col justify-center">
          <SectionHeader
            title="Gestión de Reportes"
            subtitle="Selecciona una categoría operativa, revisa el alcance de cada reporte y configura sus filtros antes de exportar o consultar."
          />
        </div>

        {activeLogo && (
          <img
            className="h-10 w-auto max-w-[35%] shrink-0 self-start object-contain sm:h-16 sm:max-w-none sm:self-center md:h-20"
            src={activeLogo}
            alt="Logo de la empresa"
          />
        )}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-600 dark:bg-[#272b34]">
        <TabHeader
          tabs={categoryTabs}
          activeTab={activeCategory}
          onTabChange={(nextTab) => setActiveCategory(nextTab)}
        />
      </div>

      <section className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredReports.map((item) => {
              const ItemIcon = item.icon;

              return (
                <article
                  key={item.slug}
                  className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-alpac-primary-500/60 hover:shadow-md dark:border-slate-600 dark:bg-[#272b34] dark:hover:border-alpac-primary-500/70"
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 dark:border-slate-600 dark:bg-[#272b34] dark:text-slate-200">
                        <ItemIcon size={22} />
                      </span>
                      <h4 className="m-0 text-base font-semibold text-slate-900 dark:text-white">
                        {item.title}
                      </h4>
                    </div>
                    <p className="m-0 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-end border-t border-slate-200 pt-3.5 dark:border-slate-700">
                    <Button
                      type="button"
                      size="giant"
                      label={item.actionLabel}
                      disabled={!item.isAvailable}
                      icon={
                        item.isAvailable ? (
                          <ArrowUpRight size={16} />
                        ) : undefined
                      }
                      onClick={() => handleTriggerReport(item)}
                      className={
                        item.isAvailable
                          ? "rounded-xl! text-[15px]! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!"
                          : "rounded-xl! text-[15px]!"
                      }
                    />
                  </div>
                </article>
            );
          })}
        </div>
      </section>

      <OutputsByEquipmentReportModal
        isOpen={isOutputsByEquipmentModalOpen}
        onClose={() => setIsOutputsByEquipmentModalOpen(false)}
      />

      <OutputsDetailByEquipmentReportModal
        isOpen={isOutputsDetailByEquipmentModalOpen}
        onClose={() => setIsOutputsDetailByEquipmentModalOpen(false)}
      />

      <OutputsConsolidatedByEquipmentReportModal
        isOpen={isOutputsConsolidatedByEquipmentModalOpen}
        onClose={() => setIsOutputsConsolidatedByEquipmentModalOpen(false)}
      />

      <StockDailyReportModal
        isOpen={isStockDailyModalOpen}
        onClose={() => setIsStockDailyModalOpen(false)}
      />

      <InventoryPeriodReportModal
        isOpen={isInventoryPeriodModalOpen}
        onClose={() => setIsInventoryPeriodModalOpen(false)}
      />

      <InventoryMovementReportModal
        isOpen={isInventoryMovementModalOpen}
        onClose={() => setIsInventoryMovementModalOpen(false)}
      />

      <InventoryTurnoverReportModal
        isOpen={isInventoryTurnoverModalOpen}
        onClose={() => setIsInventoryTurnoverModalOpen(false)}
      />

      <KardexReportModal
        isOpen={isKardexModalOpen}
        onClose={() => setIsKardexModalOpen(false)}
      />

      {AlertComponent}
    </div>
  );
};
