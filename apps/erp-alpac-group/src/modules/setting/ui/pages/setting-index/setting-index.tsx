import { m, LazyMotion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { CookieStorageAdapter } from "@app/core/adapters/cookie-storage-adapter";
import { Profile } from "./components/profile/profile";
import { NotificationsSettings } from "./components/notifications/notifications";
import { SecuritySettings } from "./components/security/security";

const loadFeatures = () => import("framer-motion").then((res) => res.domAnimation);

export const SettingIndex = () => {
    const navigate = useNavigate();
    const { alias_company } = useParams<{ alias_company: string }>();

    const handleBack = () => {
        const alias = alias_company ?? CookieStorageAdapter.getCompanyAlias();
        if (!alias) return;
        navigate(`/${alias}/dashboard`);
    };

    return (
        <LazyMotion features={loadFeatures} strict>
            <m.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.28 }}
                className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-3 py-3 sm:gap-7 sm:px-6 sm:py-6 lg:py-9"
            >
                {/* Header */}
                <header className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                    <div>
                        <h1 className="m-0 text-base font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
                            Configuración de cuenta
                        </h1>
                        <p className="m-0 mt-0.5 text-[11px] text-slate-500 sm:mt-1 sm:text-sm dark:text-slate-400">
                            Gestiona tu perfil corporativo, foto de cuenta, notificaciones y seguridad de sesión.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={handleBack}
                        className="inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200/90 bg-white/80 px-2.5 py-1 text-[11px] font-medium text-slate-700 shadow-2xs transition-colors hover:bg-white hover:text-slate-900 sm:gap-2 sm:rounded-xl sm:px-4 sm:py-2 sm:text-sm dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08] dark:hover:text-white"
                    >
                        <ArrowLeft className="h-3 w-3 sm:h-4 sm:w-4" />
                        <span>Volver al Dashboard</span>
                    </button>
                </header>

                {/* Secciones verticales con scroll */}
                <div className="flex flex-col gap-4 pb-6 sm:gap-8 sm:pb-10">
                    <Profile />
                    <NotificationsSettings />
                    <SecuritySettings />
                </div>
            </m.div>
        </LazyMotion>
    );
};