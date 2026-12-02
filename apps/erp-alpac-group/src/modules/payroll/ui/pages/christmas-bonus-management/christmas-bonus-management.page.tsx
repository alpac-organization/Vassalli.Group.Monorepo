import { Breadcrumb, Button, Tabs, type TabItem } from "@alpac/design-system";
import { RoleEnum } from "@app/core/enums/role.enum";
import { AdvancesTab } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/advances-tab/advances-tab";
import { ChristmasBonusPageHeader } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/christmas-bonus-page-header/christmas-bonus-page-header";
import { SettlementsTab } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/settlements-tab/settlements-tab";
import { christmasBonusPrimaryButtonClassName } from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/christmas-bonus.variants";
import { useBaseUrl } from "@app/shared/hooks/useBaseUrl";
import { useParams } from "@app/shared/hooks/useParams";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { m } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

const tabsIds = ["advances", "settlements"] as const;

const [defaultTab] = tabsIds;

export const ChristmasBonusManagementPage = () => {
  const navigate = useNavigate();
  const { baseUrl } = useBaseUrl();
  const { searchParams, setParam } = useParams();
  const { role } = useUserStore();
  const [isRequestAdvanceOpen, setIsRequestAdvanceOpen] = useState(false);
  const [isCalculateOpen, setIsCalculateOpen] = useState(false);

  const canRequestAdvance =
    role === RoleEnum.ADMINISTRATOR || role === RoleEnum.MANAGER;
  const canPay = role === RoleEnum.ADMINISTRATOR;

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
        render: () => (
          <AdvancesTab
            isRequestOpen={isRequestAdvanceOpen}
            onRequestClose={() => setIsRequestAdvanceOpen(false)}
          />
        ),
      },
      {
        id: "settlements",
        label: "Pago de aguinaldo",
        render: () => (
          <SettlementsTab
            canPay={canPay}
            isCalculateOpen={isCalculateOpen}
            onCalculateClose={() => setIsCalculateOpen(false)}
          />
        ),
      },
    ],
    [isRequestAdvanceOpen, isCalculateOpen, canPay],
  );

  const showRequestAdvanceButton =
    canRequestAdvance && activeTab === "advances";
  const showCalculateButton = canRequestAdvance && activeTab === "settlements";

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

      {showRequestAdvanceButton && (
        <div className="flex justify-start">
          <Button
            type="button"
            size="giant"
            label="Solicitar adelanto"
            styles={{ width: "max-content" }}
            className={christmasBonusPrimaryButtonClassName}
            onClick={() => setIsRequestAdvanceOpen(true)}
          />
        </div>
      )}

      {showCalculateButton && (
        <div className="flex justify-start">
          <Button
            type="button"
            size="giant"
            label="Calcular liquidación anual"
            styles={{ width: "max-content" }}
            className={christmasBonusPrimaryButtonClassName}
            onClick={() => setIsCalculateOpen(true)}
          />
        </div>
      )}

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
