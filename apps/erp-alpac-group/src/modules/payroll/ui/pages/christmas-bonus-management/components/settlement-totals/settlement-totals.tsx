import { SummaryItem } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/summary-item/summary-item";
import { formatCurrency } from "@app/shared/utils/currency.utils";

type SettlementTotalsProps = {
  totalGrossEntitlement: number;
  totalAdvancesPaid: number;
  totalChildSupportWithholding: number;
  totalAmountToPay: number;
  totalExcessAdvancesToRecover: number;
};

export const SettlementTotals = ({
  totalGrossEntitlement,
  totalAdvancesPaid,
  totalChildSupportWithholding,
  totalAmountToPay,
  totalExcessAdvancesToRecover,
}: SettlementTotalsProps) => (
  <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
    <SummaryItem
      label="Aguinaldo bruto"
      value={formatCurrency(totalGrossEntitlement)}
    />
    <SummaryItem label="Adelantos" value={formatCurrency(totalAdvancesPaid)} />
    <SummaryItem
      label="Pensión alimenticia"
      value={formatCurrency(totalChildSupportWithholding)}
    />
    <SummaryItem
      label="Exceso a recuperar"
      value={formatCurrency(totalExcessAdvancesToRecover)}
    />
    <SummaryItem
      label="Total a pagar"
      value={formatCurrency(totalAmountToPay)}
      highlight
    />
  </dl>
);
