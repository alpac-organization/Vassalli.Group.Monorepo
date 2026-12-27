import { useEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { TopNavbar } from "@app/shared/layouts/dashboard-layout/components/navbar/top-navbar";
import { m, LazyMotion, AnimatePresence } from "framer-motion";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { Modal } from "@alpac/design-system";
import { CookieStorageAdapter } from "@app/core/adapters/cookie-storage-adapter";
import { useAuth } from "@app/modules/auth/ui/hooks/useAuth";
import { useNotificationConfig } from "@app/modules/dashboard/ui/hooks/useNotificationConfig";
import { getFirebaseCloudMessagingToken } from "@app/shared/hooks/useNotifications";
import { getMessagingInstance } from "@app/firebase-config";
import { useNavigate } from "react-router-dom";

import Sidebarlayout from "@app/shared/layouts/dashboard-layout/components/Sidebar/Sidebar-layout";
import useSessionStorageSidebar from "@app/shared/layouts/dashboard-layout/hooks/useSessionStorageSidebar";
import { NotificationSidebar } from "@app/shared/components/notification/notification-sidebar/notification-sidebar";

import type { SidebarLink } from "./components/Sidebar/types/sidebar.types";
import { isRouteAuthorized, getAuthorizedPaths } from "./utils/route-authorization.utils";
import { useCompanyStore } from "@app/shared/stores/useCompanyStore";

const loadFeatures = () => import("framer-motion").then((res) => res.domAnimation);

const MODULE_NAME_BY_PATH: Record<string, string> = {
   warehouse: "Almacén",
   purchasing: "Compras",
   finance: "Finanzas",
   management: "Gerencia",
   inventory: "Inventario",
   payroll: "Nómina",
   admin: "Administración",
   "admin-warehouse": "Admin. Almacén",
   "warehouse-managua": "Almacén Managua",
};

function resolveCurrentModuleName(
   moduleName: string,
   moduleBasePath: string,
   moduleCode: string,
   companyAlias: string,
): string {
   if (moduleName?.trim()) return moduleName.trim();
   const normalizedPath = (moduleBasePath ?? "").replace(/^\/+|\/+$/g, "").toLowerCase();
   const firstSegment = normalizedPath.split("/")[0] ?? "";
   return (
      MODULE_NAME_BY_PATH[normalizedPath] ??
      MODULE_NAME_BY_PATH[firstSegment] ??
      (moduleCode || companyAlias)
   );
}

export const DashboardLayout = () => {
   const [showModal, setShowModal] = useState(false);
   const [isLogout, setLogout] = useState(false);
   const { isOpenSidebar, setIsOpenSidebar } = useSessionStorageSidebar();
   const { startProcessToCloseSession } = useAuth();
   const { UnlinkPushToken } = useNotificationConfig();
   const location = useLocation();
   const navigate = useNavigate();
   const mainContentRef = useRef<HTMLElement | null>(null);
   const { companyAlias, moduleCode, moduleName, moduleBasePath, role } = useUserStore();
   const { neutralUrlImage } = useCompanyStore();

   const currentModuleName = resolveCurrentModuleName(
      moduleName,
      moduleBasePath,
      moduleCode,
      companyAlias,
   );

   const authorizedPaths: SidebarLink[] = getAuthorizedPaths(moduleCode, role);
   const isAuthorizedPath = isRouteAuthorized(location.pathname, authorizedPaths);

   const handleLogout = async function () {
      try {
         setLogout(true);

         const companyId = useUserStore.getState().companyId ?? "";
         const refreshToken = CookieStorageAdapter.getRefreshToken() ?? "";

         // Cierre de sesión intencional: revocar únicamente el token push de este dispositivo/plataforma
         if (
            companyId &&
            typeof Notification !== "undefined" &&
            Notification.permission === "granted"
         ) {
            try {
               const messaging = await getMessagingInstance();
               const fcmToken = messaging
                  ? ((await getFirebaseCloudMessagingToken(messaging)) ?? "")
                  : "";
               if (fcmToken) {
                  await UnlinkPushToken.mutateAsync({
                     company_id: companyId,
                     token: fcmToken,
                  });
               }
            } catch {
               // No bloquear el cierre de sesión si falla la desvinculación push
            }
         }

         await startProcessToCloseSession.mutateAsync({
            company_id: companyId,
            refresh_token: refreshToken,
         });
      } catch (error) {
         throw error;
      } finally {
         setLogout(false);
      }
   };

   useEffect(() => {
      if (!isAuthorizedPath) {
         setShowModal(true);
      }
   }, [isAuthorizedPath]);

   useEffect(() => {
      mainContentRef.current?.scrollTo({ top: 0, behavior: "auto" });
      if (window.innerWidth < 1280) {
         setIsOpenSidebar(false);
      }
   }, [location.pathname, setIsOpenSidebar]);

   return (
      <LazyMotion features={loadFeatures} strict>
         <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="flex h-screen text-white overflow-hidden border-t border-slate-900 dark:border-slate-600"
         >
            <Sidebarlayout
               setIsOpen={setIsOpenSidebar}
               isOpen={isOpenSidebar}
               logoUrl={neutralUrlImage}
               nameCompany={currentModuleName}
               items={authorizedPaths}
            />

            {isOpenSidebar && (
               <div
                  className="fixed inset-0 z-40 bg-black/50 xl:hidden"
                  onClick={() => setIsOpenSidebar(false)}
                  aria-hidden
               />
            )}

            <div className="flex flex-col flex-1 w-full overflow-hidden transition-all duration-300">
               <TopNavbar
                  isOpen={isOpenSidebar}
                  setIsOpen={setIsOpenSidebar}
                  onLogout={handleLogout}
                  isLoadingLogout={isLogout && startProcessToCloseSession.isPending}
               />
               <main
                  ref={mainContentRef}
                  className="flex-1 overflow-y-auto p-5 md:p-7.5 relative "
               >
                  <AnimatePresence mode="wait">
                     {isAuthorizedPath && <Outlet />}
                  </AnimatePresence>
                  {!isAuthorizedPath && (
                     <Modal
                        isOpen={showModal}
                        variant="warning"
                        title="Acceso denegado"
                        description="No tienes permiso para acceder a esta ruta"
                        onClose={() => {
                           setShowModal(false);
                           navigate(companyAlias ? `/${companyAlias}/dashboard` : "/dashboard");
                        }}
                     />
                  )}
               </main>
            </div>

            <NotificationSidebar />
         </m.div>
      </LazyMotion>
   );
};
