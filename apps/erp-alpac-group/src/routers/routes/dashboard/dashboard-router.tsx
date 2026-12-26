import { HomePage } from "@app/modules/dashboard/ui/pages/home/home.page";
import { ContainerCopyright } from "@app/shared/layouts/container-copyright/container-copyright";
import { DashboardLayout } from "@app/shared/layouts/dashboard-layout/dashboard-layout";
import type { RouteObject } from "react-router-dom";
import { PayrollRouter } from "@app/routers/routes/payroll/payroll-router";
import { WorkManagementRouter } from "@app/routers/routes/work-management/work-managment-router";
import { ApplicationRouter } from "@app/routers/routes/application/application-router";
import { WarehouseCorintoRouter } from "@app/routers/routes/warehouse/corinto/corinto-router";
import { WarehouseManaguaRouter } from "@app/routers/routes/warehouse/managua/managua-router";
import { WarehouseAdminRouter } from "@app/routers/routes/warehouse-admin/warehouse-admin-router";
import { AdminRouter } from "@app/routers/routes/admin/admin-router";
import { PurchasingRouter } from "@app/routers/routes/purchasing/purchasing-router";
import { UsersRouter } from "@app/routers/routes/users/users-router";
import { FinanceRouter } from "../finance/finance-router";
import { ManagementRouter } from "../management/management-router";
import { TicketViewer } from "@app/modules/warehouse/ui/views/ticket-viewer/ticket-viewer";
import { InventoryRouter } from "../inventory/inventory.router";
import { AgencyCorintoRouter } from "@app/routers/routes/agency/agency-corinto-router";

export const DashboardRouter: RouteObject[] = [
	{
		element: <ContainerCopyright />,
		children: [
			{
				index: true,
				element: <HomePage />,
			},
		],
	},
	{
		path: ":moduleCode/ticket",
		element: <TicketViewer />,
	},
	{
		element: <DashboardLayout />,
		children: [
			{
				path: "payroll",
				children: PayrollRouter,
			},
			{
				path: "work-management",
				children: WorkManagementRouter,
			},
			{
				path: "applications",
				children: ApplicationRouter,
			},
			{
				path: "warehouse-corinto",
				children: WarehouseCorintoRouter,
			},
			{
				path: "warehouse-mga",
				children: WarehouseManaguaRouter,
			},
			{
				path: "warehouse-admin",
				children: WarehouseAdminRouter,
			},
			{
				path: "administration",
				children: AdminRouter,
			},
			{
				path: "purchasing",
				children: PurchasingRouter,
			},
			{
				path: "finance",
				children: FinanceRouter,
			},
			{
				path: "management",
				children: ManagementRouter,
			},
			{
				path: "inventory",
				children: InventoryRouter
			},
			{
				path: "agency-cto",
				children: AgencyCorintoRouter
			},
			{
				path: "control-users",
				children: UsersRouter
			}
		],
	},
];
