import { lazy, Suspense, useState, type ReactNode } from "react";

export const LazyModalDetailsPayroll = lazy(() =>
  import(
    "@app/modules/payroll/ui/pages/nomina/components/collaborator-details-payroll/modal-details-payroll"
  ).then((module) => ({ default: module.ModalDetailsPayroll })),
);

export const LazyPayrollGenerateReportsModal = lazy(
  () =>
    import(
      "@app/modules/payroll/ui/pages/nomina/components/payroll-generate-reports-modal/payroll-generate-reports-modal"
    ),
);

export const LazyCreateIncomeModal = lazy(() =>
  import(
    "@app/modules/payroll/ui/pages/nomina/components/incomes/create-income-modal/create-income-modal"
  ).then((module) => ({ default: module.CreateIncomeModal })),
);

export const LazyAddDeductionModal = lazy(() =>
  import(
    "@app/modules/payroll/ui/pages/nomina/components/deductions/add-deduction-modal/add-deduction-modal"
  ).then((module) => ({ default: module.AddDeductionModal })),
);

export const LazyNewPermissionRequestModal = lazy(() =>
  import(
    "@app/modules/payroll/ui/pages/permissions/components/new-permission-request/new-permission-modal"
  ).then((module) => ({ default: module.NewPermissionRequestModal })),
);

type MountOnFirstOpenProps = {
  isOpen: boolean;
  children: ReactNode;
};

export function MountOnFirstOpen({ isOpen, children }: MountOnFirstOpenProps) {
  const [hasOpened, setHasOpened] = useState(isOpen);

  if (isOpen && !hasOpened) setHasOpened(true);

  if (!hasOpened) return null;

  return <Suspense fallback={null}>{children}</Suspense>;
}
