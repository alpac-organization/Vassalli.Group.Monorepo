import { useEffect, useState } from "react";
import { Bell, Smartphone } from "lucide-react";
import type { NotificationBannerProps } from "./notification-banner.types";
import { Button, Modal } from "@alpac/design-system";
import { NotificationConfirm } from "../notification-confirm/notification-confirm";
import { AnimatePresence, m } from "framer-motion";
import { detectPlatform, redirectToSettings } from "./notification-banner.variants";
import { getDeviceInstallationId, getDevicePlatform } from "@app/shared/utils/device-name.utils";

export const STANDALONE_PUSH_PROMPT_KEY = "alpac_standalone_push_prompt_v1";

function isStandaloneInstall(): boolean {
	if (typeof window === "undefined") return false;
	const platform = getDevicePlatform();
	return platform === "pwa_mobile" || platform === "pwa_desktop" || platform === "ios" || platform === "android";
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
	const [dismissed] = useState(false);
	const [isConfirmOpen, setIsConfirmOpen] = useState(false);
	const [isInstallPromptOpen, setIsInstallPromptOpen] = useState(false);
	const [willChange, setWillChange] = useState("transform, opacity");

	const permission = typeof Notification !== "undefined" ? Notification.permission : null;
	const isDenied = permission === "denied";

	// Al abrir la app instalada (teléfono o PWA) por primera vez en esta instalación,
	// levantamos un popup amigable para pedir permiso y resincronizar el dispositivo.
	// Si el usuario elige "Ahora no", no volvemos a molestar y puede activarlas en Configuración.
	useEffect(() => {
		if (typeof window === "undefined" || typeof Notification === "undefined") return;
		if (!isStandaloneInstall()) return;

		const installationId = getDeviceInstallationId();
		const state = getStandalonePromptState();
		if (state === `synced:${installationId}` || state === `dismissed:${installationId}`) {
			return;
		}

		const timer = window.setTimeout(() => {
			setIsInstallPromptOpen(true);
		}, 900);

		return () => window.clearTimeout(timer);
	}, []);

	const handleInstallPromptActivate = async () => {
		const outcome = await requestPermission();
		if (outcome === "granted") {
			markStandalonePushSynced();
			setIsInstallPromptOpen(false);
			return;
		}
		setIsInstallPromptOpen(false);
		setIsConfirmOpen(true);
	};

	const handleInstallPromptDismiss = () => {
		try {
			localStorage.setItem(
				STANDALONE_PUSH_PROMPT_KEY,
				`dismissed:${getDeviceInstallationId()}`,
			);
		} catch {
			// ignore storage errors
		}
		setIsInstallPromptOpen(false);
	};

	// 1ro: intenta levantar el popup nativo de permisos.
	// Si no lo levanta (denegado / no soportado / no se preguntó de nuevo),
	// se abre la modal con el instructivo según la plataforma.
	const handleActivate = async () => {
		const outcome = await requestPermission();
		if (outcome === "granted") {
			markStandalonePushSynced();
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
			setIsConfirmOpen(false);
			return;
		}
		redirectToSettings(detectPlatform());
		setIsConfirmOpen(false);
	};

	return (
		<>
			<AnimatePresence>
				{permissionGranted === false && !dismissed && (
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

								{/* Mobile: copy corto + dos botones */}
								<div className="flex flex-1 min-w-0 items-center justify-between gap-2 md:hidden">
									<p className="text-xs text-white/85 truncate">
										Notificaciones desactivadas
									</p>

									<div className="flex shrink-0 gap-2">
										<button
											type="button"
											className="rounded-lg bg-white px-2.5 py-1.5 text-xs font-medium text-[#5b2d8f] transition hover:bg-white/90"
											onClick={handleActivate}
										>
											Activar
										</button>
									</div>
								</div>

								<div className="hidden flex-1 min-w-0 items-center justify-between gap-4 md:flex">

									<p className="text-sm text-white/85 truncate">
										Actualmente no tienes permisos para recibir notificaciones. Activalas para no perderte actualizaciones importantes.
									</p>

									<Button
										label={isDenied ? "Cómo activar" : "Activar notificaciones"}
										size="medium"
										className="shrink-0! rounded-lg! bg-white! px-4! py-1.5! text-[16px]! font-medium! text-[#5b2d8f]! transition! hover:bg-white/90!"
										onClick={handleActivate}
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
				title="Activar notificaciones en este dispositivo"
				size="md"
			>
				<div className="flex flex-col gap-4">
					<div className="flex items-start gap-3">
						<div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500 dark:text-blue-400">
							<Smartphone size={20} />
						</div>
						<div className="flex flex-col gap-1">
							<p className="m-0! text-sm text-slate-700 dark:text-slate-200">
								Vincula esta aplicación para recibir alertas de aprobaciones, rechazos y comunicados incluso cuando esté cerrada.
							</p>
							<p className="m-0! text-xs text-slate-500 dark:text-slate-400">
								Si prefieres hacerlo después, podrás activarlas en cualquier momento desde Configuración → Notificaciones.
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
							label={isLoading ? "Activando..." : "Activar notificaciones"}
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
