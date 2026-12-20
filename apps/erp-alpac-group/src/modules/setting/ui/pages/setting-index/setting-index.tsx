import { m, LazyMotion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { CookieStorageAdapter } from "@app/core/adapters/cookie-storage-adapter";
import { Profile } from "./components/profile/profile";
import { Appearance } from "./components/appearence/appearence";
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
                className="mx-auto flex w-full max-w-5xl flex-col gap-7 px-4 py-6 sm:px-6 lg:py-9"
            >
                {/* Header */}
                <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="m-0 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                            Configuración de cuenta
                        </h1>
                        <p className="m-0 mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Gestiona tu perfil corporativo, foto de cuenta, notificaciones y seguridad de sesión.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={handleBack}
                        className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-xs transition-colors hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08] dark:hover:text-white"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        <span>Volver al Dashboard</span>
                    </button>
                </header>

                {/* Secciones verticales con scroll */}
                <div className="flex flex-col gap-8 pb-10">
                    <Profile />
                    <Appearance />
                    <NotificationsSettings />
                    <SecuritySettings />
                </div>
            </m.div>
        </LazyMotion>
    );
};