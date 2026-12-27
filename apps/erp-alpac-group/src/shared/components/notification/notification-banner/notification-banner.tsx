import { useEffect, useState } from "react";
import { Bell, Smartphone } from "lucide-react";
import type { NotificationBannerProps } from "./notification-banner.types";
import { Button, Modal } from "@alpac/design-system";
import { NotificationConfirm } from "../notification-confirm/notification-confirm";
import { AnimatePresence, m } from "framer-motion";
import { detectPlatform, redirectToSettings } from "./notification-banner.variants";
import { getDeviceInstallationId, isInstalledApp } from "@app/shared/utils/device-name.utils";
import { useNotificationPreferences } from "@app/modules/dashboard/ui/hooks/useNotificationManagement";
import { useUserStore } from "@app/shared/stores/useUserStore";

export const STANDALONE_PUSH_PROMPT_KEY = "alpac_standalone_push_prompt_v1";
const SESSION_DISMISSED_KEY = "alpac_push_prompt_dismissed_session";

function isStandaloneInstall(): boolean {
	return isInstalledApp();
}

function getStandalonePromptState(): string | null {
	try {
		return localStorage.getItem(STANDALONE_PUSH_PROMPT_KEY);
	} catch {
		return null;
	}
}

export function markStandalonePushSynced() {
	try {
		localStorage.setItem(STANDALONE_PUSH_PROMPT_KEY, `synced:${getDeviceInstallationId()}`);
	} catch {
		// ignore storage errors
	}
}

export function clearStandalonePushSynced() {
	try {
		localStorage.removeItem(STANDALONE_PUSH_PROMPT_KEY);
	} catch {
		// ignore storage errors
	}
}

export function NotificationPermissionBanner({ permissionGranted, requestPermission, isLoading }: NotificationBannerProps) {
	const companyId = useUserStore((s) => s.companyId);
	const { preferencesQuery, savePreferences } = useNotificationPreferences(companyId, Boolean(companyId));

	const [isConfirmOpen, setIsConfirmOpen] = useState(false);
	const [isInstallPromptOpen, setIsInstallPromptOpen] = useState(false);
	const [willChange, setWillChange] = useState("transform, opacity");

	const isSupported = typeof window !== "undefined" && typeof Notification !== "undefined";
	const permission: NotificationPermission | "unsupported" = isSupported ? Notification.permission : "unsupported";
	const isDenied = permission === "denied";
	const needsIOSInstall =
		typeof navigator !== "undefined" &&
		/iPad|iPhone|iPod/.test(navigator.userAgent) &&
		!isStandaloneInstall();

	const enablePushPreference = () => {
		if (!companyId) return;
		const current = preferencesQuery.data;
		savePreferences.mutate({
			module_id: null,
			allow_in_app: current?.allow_in_app ?? true,
			allow_push: true,
			allow_email: current?.allow_email ?? true,
			push_permission_status: "granted",
		});
	};

	// Levanta el popup automáticamente al entrar si:
	// 1. El permiso del navegador/teléfono sigue pendiente ("default")
	// 2. O si es PWA instalada y aún no se ha sincronizado esta instalación
	// 3. O si es iPhone/iPad en navegador y necesita instalar la app
	// Si el usuario pulsa "Ahora no", se oculta solo durante esta sesión.
	useEffect(() => {
		if (typeof window === "undefined") return;

		try {
			if (sessionStorage.getItem(SESSION_DISMISSED_KEY) === "1") return;
		} catch {
			// ignore storage errors
		}

		const installationId = getDeviceInstallationId();
		const syncedState = getStandalonePromptState();
		const isThisInstallSynced = syncedState === `synced:${installationId}`;

		const shouldPrompt =
			needsIOSInstall ||
			(isSupported && permission === "default") ||
			(isStandaloneInstall() && !isThisInstallSynced && permission !== "denied");

		if (!shouldPrompt) return;

		const timer = window.setTimeout(() => {
			setIsInstallPromptOpen(true);
		}, 600);

		return () => window.clearTimeout(timer);
	}, [isSupported, needsIOSInstall, permission]);

	const handleInstallPromptActivate = async () => {
		const outcome = await requestPermission();
		if (outcome === "granted") {
			markStandalonePushSynced();
			enablePushPreference();
			setIsInstallPromptOpen(false);
			return;
		}
		setIsInstallPromptOpen(false);
		setIsConfirmOpen(true);
	};

	const handleInstallPromptDismiss = () => {
		try {
			sessionStorage.setItem(SESSION_DISMISSED_KEY, "1");
		} catch {
			// ignore storage errors
		}
		setIsInstallPromptOpen(false);
	};

	// 1ro: intenta levantar el popup nativo de permisos.
	// Si no lo levanta (denegado / no soportado / iOS sin instalar),
	// se abre la modal con el instructivo según la plataforma.
	const handleActivate = async () => {
		const outcome = await requestPermission();
		if (outcome === "granted") {
			markStandalonePushSynced();
			enablePushPreference();
			return;
		}
		setIsConfirmOpen(true);
	};

	// Dentro de la modal: reintenta el popup nativo. Si tampoco se levanta,
	// redirige a la configuración de notificaciones según el dispositivo.
	const handleModalAction = async () => {
		const outcome = await requestPermission();
		if (outcome === "granted") {
			markStandalonePushSynced();
			enablePushPreference();
			setIsConfirmOpen(false);
			return;
		}
		redirectToSettings(detectPlatform());
		setIsConfirmOpen(false);
	};

	const showBanner = permissionGranted === false || needsIOSInstall;

	return (
		<>
			<AnimatePresence>
				{showBanner && (
					<m.div
						key="notification-permission-banner"
						initial={{ opacity: 0, y: -8 }}
						animate={{ opacity: 1, y: 0 }}
						exit={{ opacity: 0, y: -8 }}
						transition={{ duration: 0.4, ease: "easeOut" }}
						style={{ willChange }}
						onAnimationStart={() => setWillChange("transform, opacity")}
						onAnimationComplete={() => setWillChange("auto")}
						className="relative w-full overflow-hidden bg-linear-to-r from-[#3a2b6e] via-[#5b2d8f] to-[#7b2fa3] px-4 py-3 text-white shadow-md">
						<div className="container max-w-330 m-auto">
							<div className="flex items-center gap-3">
								<div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15">
									<Bell size={18} />
								</div>

								<div className="flex flex-1 min-w-0 items-center justify-between gap-2 md:hidden">
									<p className="m-0! text-xs text-white/85 truncate">
										{needsIOSInstall
											? "Instala la app para activar notificaciones"
											: "Permite las notificaciones en este dispositivo"}
									</p>

									<div className="flex shrink-0 gap-2">
										<button
											type="button"
											className="rounded-lg bg-white px-2.5 py-1.5 text-xs font-medium text-[#5b2d8f] transition hover:bg-white/90"
											onClick={() => void handleActivate()}
										>
											{isDenied ? "Cómo activar" : "Permitir"}
										</button>
									</div>
								</div>

								<div className="hidden flex-1 min-w-0 items-center justify-between gap-4 md:flex">
									<p className="m-0! text-sm text-white/85 truncate">
										{needsIOSInstall
											? "Para recibir notificaciones en iPhone/iPad, agrega la aplicación a tu pantalla de inicio."
											: "Permite las notificaciones para recibir alertas de aprobaciones, rechazos y comunicados."}
									</p>

									<Button
										label={isDenied ? "Cómo activar" : "Permitir notificaciones"}
										size="medium"
										className="shrink-0! rounded-lg! bg-white! px-4! py-1.5! text-[15px]! font-medium! text-[#5b2d8f]! transition! hover:bg-white/90!"
										onClick={() => void handleActivate()}
									/>
								</div>
							</div>
						</div>
					</m.div>
				)}
			</AnimatePresence>

			<Modal
				isOpen={isInstallPromptOpen}
				onClose={handleInstallPromptDismiss}
				title="Permitir notificaciones en este dispositivo"
				size="md"
			>
				<div className="flex flex-col gap-4">
					<div className="flex items-start gap-3">
						<div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500 dark:text-blue-400">
							<Smartphone size={20} />
						</div>
						<div className="flex flex-col gap-1">
							<p className="m-0! text-sm text-slate-700 dark:text-slate-200">
								{needsIOSInstall
									? "Agrega esta aplicación a tu pantalla de inicio desde Compartir → Agregar a pantalla de inicio para poder activar las notificaciones."
									: "Autoriza las notificaciones para vincular este dispositivo y recibir alertas de aprobaciones, rechazos y comunicados."}
							</p>
							<p className="m-0! text-xs text-slate-500 dark:text-slate-400">
								Luego podrás activar o desactivar las notificaciones push cuando quieras desde Configuración → Notificaciones.
							</p>
						</div>
					</div>

					<div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2 border-t border-slate-200 dark:border-neutral-700">
						<Button
							type="button"
							size="giant"
							label="Ahora no"
							onClick={handleInstallPromptDismiss}
							className="w-full! sm:w-auto! text-[14px]! rounded-md! bg-white! dark:bg-transparent! text-slate-700! dark:text-slate-300! border! border-slate-300! dark:border-slate-600!"
						/>
						<Button
							type="button"
							size="giant"
							disabled={isLoading}
							label={
								isLoading
									? "Activando..."
									: needsIOSInstall
										? "Ver instrucciones"
										: "Permitir notificaciones"
							}
							onClick={() => void handleInstallPromptActivate()}
							className="w-full! sm:w-auto! text-[14px]! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!"
						/>
					</div>
				</div>
			</Modal>

			<NotificationConfirm
				isOpen={isConfirmOpen}
				onClose={() => setIsConfirmOpen(false)}
				onConfirm={handleModalAction}
				isLoading={isLoading}
			/>
		</>
	);
}
