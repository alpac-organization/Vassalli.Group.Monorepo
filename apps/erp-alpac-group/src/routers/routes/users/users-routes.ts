import type { SidebarLink } from "@app/shared/layouts/dashboard-layout/components/Sidebar/types/sidebar.types";
import { Users } from "lucide-react";

export const getUsersRoutes = () => {
  const usersManagementSection: SidebarLink = {
    id: "users-management",
    label: "Usuarios",
    path: "management",
    icon: Users,
  };

  return {
    usersManagementSection,
  };
};
