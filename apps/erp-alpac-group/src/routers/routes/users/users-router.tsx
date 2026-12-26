import type { RouteObject } from "react-router-dom";
import { UsersManagementPage } from "@app/modules/users/ui/pages/users-management/users-management.page";

export const UsersRouter: RouteObject[] = [
  {
    path: "management",
    element: <UsersManagementPage />,
  },
];
