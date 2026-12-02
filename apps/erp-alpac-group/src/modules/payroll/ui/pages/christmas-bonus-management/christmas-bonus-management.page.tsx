import { Breadcrumb, Tabs, type TabItem } from "@alpac/design-system";
import { AdvancesTab } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/advances-tab/advances-tab";
import { ChristmasBonusPageHeader } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/christmas-bonus-page-header/christmas-bonus-page-header";
import { SettlementsTab } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/settlements-tab/settlements-tab";
import { useBaseUrl } from "@app/shared/hooks/useBaseUrl";
import { useParams } from "@app/shared/hooks/useParams";
import { m } from "framer-motion";
import { useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";

const tabsIds = ["advances", "settlements"] as const;

const [defaultTab] = tabsIds;

export const ChristmasBonusManagementPage = () => {
  const navigate = useNavigate();
  const { baseUrl } = useBaseUrl();
  const { searchParams, setParam } = useParams();

  const tabFromUrl = searchParams.get("tab");
  const isValidTab = tabsIds.some((tab) => tab === tabFromUrl);
  const activeTab = isValidTab && tabFromUrl ? tabFromUrl : defaultTab;

  useEffect(() => {
    if (!isValidTab) {
      setParam("tab", defaultTab);
    }
  }, [isValidTab, setParam]);

  const tabs: TabItem<string>[] = useMemo(
    () => [
      {
        id: "advances",
        label: "Adelanto de aguinaldo",
        render: () => <AdvancesTab />,
      },
      {
        id: "settlements",
        label: "Pago de aguinaldo",
        render: () => <SettlementsTab />,
      },
    ],
    [],
  );

  return (
    <m.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col gap-4"
    >
      <div className="flex justify-start">
        <Breadcrumb
          items={[
            {
              label: "Dashboard",
              url: `${baseUrl}/`,
              onClick: (url) => navigate(url),
            },
            {
              label: "Gestión de Aguinaldo",
              url: `${baseUrl}/christmas-bonus-management`,
              onClick: (url) => navigate(url),
            },
          ]}
        />
      </div>

      <ChristmasBonusPageHeader />

      <div className="relative mx-auto w-full rounded-xl border border-slate-200 bg-white p-4 dark:border-neutral-700 dark:bg-[#272B34]">
        <Tabs
          tabItems={tabs}
          activeTab={activeTab}
          animation="slide"
          onTabChange={(tabId) => setParam("tab", tabId)}
        />
      </div>
    </m.div>
  );
};
