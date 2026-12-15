import { useCallback, useEffect, useMemo, useState } from "react";
import type { PayrollGenerateReportsModalProps } from "@app/modules/payroll/ui/pages/nomina/components/payroll-generate-reports-modal/types/payroll-generate-reports-modal.types";
import { actionSupportsExcel } from "@app/modules/payroll/ui/pages/nomina/constants/payroll-generate-formats.constants";
import type { PayrollReportOption } from "@app/modules/payroll/ui/pages/nomina/constants/payroll-report-catalog";
import type { PayrollActionValue } from "@app/modules/payroll/ui/pages/nomina/types/payroll-actions.types";
import {
  usePayrollReportActions,
  type UsePayrollReportActionsProps,
} from "@app/modules/payroll/ui/hooks/payroll/usePayrollReportActions";

type UsePayrollReportFlowProps = Omit<
  UsePayrollReportActionsProps,
  "timelineStartDate" | "timelineEndDate"
> & {
  options: PayrollReportOption[];
};

export type PayrollReportModalProps = Omit<
  PayrollGenerateReportsModalProps,
  "appearance" | "confirmDisabled"
>;

const toDateInput = (date?: string) => date?.slice(0, 10) ?? "";

export function usePayrollReportFlow({
  options,
  ...actionProps
}: UsePayrollReportFlowProps) {
  const { startDate, endDate } = actionProps;

  const [isOpen, setIsOpen] = useState(false);
  const [selectedAction, setSelectedAction] =
    useState<PayrollActionValue | null>(null);
  const [pdfChecked, setPdfChecked] = useState(false);
  const [excelChecked, setExcelChecked] = useState(false);
  const [timelineStartDate, setTimelineStartDate] = useState("");
  const [timelineEndDate, setTimelineEndDate] = useState("");

  const { runAction, isGenerating } = usePayrollReportActions({
    ...actionProps,
    timelineStartDate,
    timelineEndDate,
  });

  useEffect(() => {
    if (selectedAction && !options.some((o) => o.value === selectedAction)) {
      setSelectedAction(null);
    }
  }, [selectedAction, options]);

  const openModal = useCallback(() => {
    setSelectedAction(null);
    setPdfChecked(false);
    setExcelChecked(false);
    setTimelineStartDate(toDateInput(startDate));
    setTimelineEndDate(toDateInput(endDate));
    setIsOpen(true);
  }, [startDate, endDate]);

  const closeModal = useCallback(() => {
    if (isGenerating) return;
    setIsOpen(false);
  }, [isGenerating]);

  const confirm = useCallback(async () => {
    if (!selectedAction) return;
    if (!pdfChecked && !excelChecked) return;
    try {
      if (pdfChecked) {
        await runAction(selectedAction, "pdf");
      }
      if (excelChecked && actionSupportsExcel(selectedAction)) {
        await runAction(selectedAction, "excel");
      }
    } finally {
      setIsOpen(false);
    }
  }, [selectedAction, pdfChecked, excelChecked, runAction]);

  const modalProps = useMemo<PayrollReportModalProps>(
    () => ({
      isOpen,
      onClose: closeModal,
      options,
      selectedAction,
      onSelectedActionChange: setSelectedAction,
      generatePdfChecked: pdfChecked,
      generateExcelChecked: excelChecked,
      onGeneratePdfChange: setPdfChecked,
      onGenerateExcelChange: setExcelChecked,
      onConfirm: confirm,
      isConfirmLoading: isGenerating,
      timelineStartDate,
      timelineEndDate,
      onTimelineStartDateChange: setTimelineStartDate,
      onTimelineEndDateChange: setTimelineEndDate,
    }),
    [
      isOpen,
      closeModal,
      options,
      selectedAction,
      pdfChecked,
      excelChecked,
      confirm,
      isGenerating,
      timelineStartDate,
      timelineEndDate,
    ],
  );

  return { openModal, isGenerating, modalProps };
}
