import { Breadcrumb, Tabs, type TabItem } from "@alpac/design-system";
import { m } from "framer-motion";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useBranchOptions } from "@app/modules/payroll/ui/hooks/depreciation/useBranchOptions";
import { DepreciationPageHeader } from "@app/modules/payroll/ui/pages/depreciation-management/components/depreciation-page-header/depreciation-page-header";
import { BranchHistoryReportModal } from "@app/modules/payroll/ui/pages/depreciation-management/components/depreciation-reports/branch-history/branch-history-report-modal";
import { CollaboratorHistoryReportModal } from "@app/modules/payroll/ui/pages/depreciation-management/components/depreciation-reports/collaborator-history/collaborator-history-report-modal";
import { DepreciationReportsModal } from "@app/modules/payroll/ui/pages/depreciation-management/components/depreciation-reports-modal/depreciation-reports-modal";
import { PoliciesTab } from "@app/modules/payroll/ui/pages/depreciation-management/components/policies-tab/policies-tab";
import { PeriodsTab } from "@app/modules/payroll/ui/pages/depreciation-management/components/periods-tab/periods-tab";
import type {
  DepreciationReportType,
  DepreciationTabProps,
} from "@app/modules/payroll/ui/pages/depreciation-management/utils/depreciation-management.types";
import { useModulePageHeader } from "@app/shared/hooks/useModulePageHeader";
import { useParams } from "@app/shared/hooks/useParams";
import { useUserStore } from "@app/shared/stores/useUserStore";

const tabsIds = ["policies", "periods"] as const;

const [defaultTab] = tabsIds;

export const DepreciationManagementPage = () => {
  const { searchParams, setParam } = useParams();
  const { breadcrumbItems } = useModulePageHeader((baseUrl) => [
    { label: "Dashboard", url: `${baseUrl}/` },
    {
      label: "Gestión de Depreciación",
      url: `${baseUrl}/payroll/depreciation-management`,
    },
  ]);

  const { branchOptions } = useBranchOptions();
  const { branchId: userBranchId } = useUserStore();
  const [pickedBranchId, setPickedBranchId] = useState("");
  const [isReportsOpen, setIsReportsOpen] = useState(false);
  const [activeReport, setActiveReport] = useState<DepreciationReportType | null>(null);

  const defaultBranchId = branchOptions.some(
    (option) => String(option.value) === userBranchId,
  )
    ? userBranchId
    : String(branchOptions[0]?.value ?? "");

  const branchId = pickedBranchId || defaultBranchId;

  const tabFromUrl = searchParams.get("tab");
  const isValidTab = tabsIds.some((tab) => tab === tabFromUrl);
  const activeTab = isValidTab && tabFromUrl ? tabFromUrl : defaultTab;

  useEffect(() => {
    if (!isValidTab) {
      setParam("tab", defaultTab);
    }
  }, [isValidTab, setParam]);

  const handleContinueReport = useCallback((reportType: DepreciationReportType) => {
    setIsReportsOpen(false);
    setActiveReport(reportType);
  }, []);

  const tabs: TabItem<string>[] = useMemo(() => {
    const tabProps: DepreciationTabProps = {
      branchOptions,
      branchId,
      onBranchChange: setPickedBranchId,
    };

    return [
      {
        id: "policies",
        label: "Políticas",
        render: () => <PoliciesTab {...tabProps} />,
      },
      {
        id: "periods",
        label: "Períodos",
        render: () => <PeriodsTab {...tabProps} />,
      },
    ];
  }, [branchOptions, branchId]);

  return (
    <m.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col gap-4"
    >
      <div className="flex justify-start">
        <Breadcrumb items={breadcrumbItems} />
      </div>

      <DepreciationPageHeader onOpenReports={() => setIsReportsOpen(true)} />

      <div className="relative mx-auto w-full rounded-xl border border-slate-200 bg-white p-4 dark:border-neutral-700 dark:bg-[#272B34]">
        <Tabs
          tabItems={tabs}
          activeTab={activeTab}
          animation="slide"
          onTabChange={(tabId) => setParam("tab", tabId)}
        />
      </div>

      <DepreciationReportsModal
        isOpen={isReportsOpen}
        onClose={() => setIsReportsOpen(false)}
        onContinue={handleContinueReport}
      />

      <BranchHistoryReportModal
        isOpen={activeReport === "branch-history"}
        onClose={() => setActiveReport(null)}
        branchOptions={branchOptions}
        branchId={branchId}
      />

      <CollaboratorHistoryReportModal
        isOpen={activeReport === "collaborator-history"}
        onClose={() => setActiveReport(null)}
      />
    </m.div>
  );
};
