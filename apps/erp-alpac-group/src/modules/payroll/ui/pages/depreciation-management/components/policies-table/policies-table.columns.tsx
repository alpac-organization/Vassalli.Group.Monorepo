import {
  Badges,
  ContextMenu,
  type ContextMenuItem,
  type TableColumn,
} from "@alpac/design-system";
import type { DepreciationPolicyResponse } from "@app/modules/payroll/domain/ApiContract/Responses/depreciation-responses/depreciation-policy.response";
import type { PolicyTableActions } from "@app/modules/payroll/ui/pages/depreciation-management/components/policies-table/policies-table.types";
import {
  contextMenuButtonClassName,
  MUTED_BADGE_CLASS,
  PAYMENT_STATUS_BADGE_CLASS,
  POLICY_STATUS,
  POLICY_STATUS_BADGE_CLASS,
  POLICY_STATUS_LABEL,
} from "@app/modules/payroll/ui/pages/depreciation-management/utils/depreciation-management.constants";
import { getPolicyStatus } from "@app/modules/payroll/ui/pages/depreciation-management/utils/depreciation-management.utils";
import { DepreciationPaymentStatusEnum } from "@app/modules/payroll/domain/enums/depreciation-enums/depreciation.enum";
import { formatDateToSpanishWords } from "@app/shared/utils/string.utils";

const actionsColumn = ({
  onEdit,
}: PolicyTableActions): TableColumn<DepreciationPolicyResponse> => ({
  key: "actions",
  label: "Acciones",
  render: (row) => {
    if (getPolicyStatus(row) === POLICY_STATUS.ENDED) return null;

    const items: ContextMenuItem[] = [
      { label: "Editar política", onClick: () => onEdit(row) },
    ];

    return (
      <ContextMenu items={items} triggerClassName={contextMenuButtonClassName} />
    );
  },
});

export const policiesTableColumns = (
  actions: PolicyTableActions,
  showActions: boolean,
): TableColumn<DepreciationPolicyResponse>[] => [
  {
    key: "branch_name",
    label: "Sucursal",
    render: (row) => row.branch_name?.trim() || "—",
  },
  {
    key: "effective_from",
    label: "Vigente desde",
    render: (row) => formatDateToSpanishWords(row.effective_from) || "—",
  },
  {
    key: "effective_to",
    label: "Vigente hasta",
    render: (row) =>
      row.effective_to ? formatDateToSpanishWords(row.effective_to) : "Indefinida",
  },
  {
    key: "deduct_non_working_days",
    label: "Descuenta días no laborados",
    render: (row) => (
      <Badges
        label={row.deduct_non_working_days ? "Sí" : "No"}
        color="transparent"
        className={
          row.deduct_non_working_days
            ? PAYMENT_STATUS_BADGE_CLASS[DepreciationPaymentStatusEnum.APPROVED]
            : MUTED_BADGE_CLASS
        }
      />
    ),
  },
  {
    key: "is_active",
    label: "Estado",
    render: (row) => {
      const status = getPolicyStatus(row);

      return (
        <Badges
          label={POLICY_STATUS_LABEL[status]}
          color="transparent"
          className={POLICY_STATUS_BADGE_CLASS[status]}
        />
      );
    },
  },
  {
    key: "created_at",
    label: "Registrada",
    render: (row) => formatDateToSpanishWords(row.created_at) || "—",
  },
  ...(showActions ? [actionsColumn(actions)] : []),
];
