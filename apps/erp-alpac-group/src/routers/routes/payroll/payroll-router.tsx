import { CollaboratorPage } from "@app/modules/payroll/ui/pages/collaborator-index/collaborator.page";
import { CollaboratorProfilePage } from "@app/modules/payroll/ui/pages/collaborator-profile/collaborator-profile-page";
import { PayrollPage } from "@app/modules/payroll/ui/pages/nomina/payroll-page";
import { PermissionPoliciesPage } from "@app/modules/payroll/ui/pages/permission-policies/permission-policies";
import { PayrollPeriodsHistoryPage } from "@app/modules/payroll/ui/pages/periods-payroll/Payroll-periods-history";
import { ApplicationsPage } from "@app/modules/applications/ui/pages/applications-index/applications.page";
import { PayrollClosedHistoryPage } from "@app/modules/payroll/ui/pages/payroll-closed-history/payroll-closed-history";
import { ActiveDeductionsPage } from "@app/modules/payroll/ui/pages/active-deduction-index/active-deduction.page";
import { AttendanceControlPage } from "@app/modules/payroll/ui/pages/attendance-control/attendance-control.page";
import { SubsidyHistoryPage } from "@app/modules/payroll/ui/pages/subsidy-history/subsidy-history.page";
import { DisciplinaryManagementPage } from "@app/modules/payroll/ui/pages/disciplinary-management/disciplinary-management.page";
import { PersonnelActionsPage } from "@app/modules/payroll/ui/pages/personnel-actions/personnel-actions.page";
import { TerminationProcessPage } from "@app/modules/payroll/ui/pages/termination-process/termination-process.page";
import { DepreciationManagementPage } from "@app/modules/payroll/ui/pages/depreciation-management/depreciation-management.page";
import { GarnishmentsReportPage } from "@app/modules/payroll/ui/pages/garnishments-report/garnishments-report.page";
import type { RouteObject } from "react-router-dom";
import { ChristmasBonusManagementPage } from "@app/modules/payroll/ui/pages/christmas-bonus-management/christmas-bonus-management.page";

export const PayrollRouter: RouteObject[] = [
  {
    path: "collaborators",
    element: <CollaboratorPage />,
    children: [
      {
        path: "collaborator-profile",
        element: <CollaboratorProfilePage />,
      },
    ],
  },
  {
    path: "gestion-nomina",
    element: <PayrollPage />,
  },
  {
    path: "disciplinary-management",
    element: <DisciplinaryManagementPage />,
  },
  {
    path: "christmas-bonus-management",
    element: <ChristmasBonusManagementPage />,
  },
  {
    path: "historial-periodos-nomina",
    children: [
      {
        index: true,
        element: <PayrollPeriodsHistoryPage />,
      },
      {
        path: ":payroll_id",
        element: <PayrollClosedHistoryPage />,
      },
    ],
  },
  {
    path: "applications",
    element: <ApplicationsPage />,
  },
  {
    path: "active-deductions",
    element: <ActiveDeductionsPage />,
  },
  {
    path: "control-asistencia",
    element: <AttendanceControlPage />,
  },
  {
    path: "subsidy-history",
    element: <SubsidyHistoryPage />,
  },
  {
    path: "permission-policies",
    element: <PermissionPoliciesPage />,
  },
  {
    path: "personnel-actions",
    element: <PersonnelActionsPage />,
  },
  {
    path: "termination-process",
    element: <TerminationProcessPage />,
  },
  {
    path: "embargos-reportes",
    element: <GarnishmentsReportPage />,
  },
  {
    path: "depreciation-management",
    element: <DepreciationManagementPage />,
  },
];
