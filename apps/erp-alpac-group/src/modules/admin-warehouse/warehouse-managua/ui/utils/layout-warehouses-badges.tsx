import { Badges } from "@alpac/design-system";
import { Check } from "lucide-react";
import { RackStatusEnum } from "@app/modules/admin-warehouse/warehouse-managua/enum/rack-status";
import { SectionStorageTypeEnum } from "@app/modules/admin-warehouse/warehouse-managua/enum/section-storage-type";
import { SectionTypeEnum } from "@app/modules/admin-warehouse/warehouse-managua/enum/section-type";
import {
	getSectionTypeLabel,
	getSectionStorageTypeLabel,
	resolveSectionType,
	resolveSectionStorageType,
} from "@app/modules/admin-warehouse/warehouse-managua/ui/utils/section-status-badge";
import { RackUsageProfileEnum } from "@app/modules/admin-warehouse/warehouse-managua/enum/rack-usage-profile";
import {
	resolveRackStatus,
	getRackStatusLabel,
	resolveRackUsageProfile,
	getRackUsageProfileLabel,
} from "@app/modules/admin-warehouse/warehouse-managua/ui/utils/rack-status-badge";


// Esta funcion Representa un badge visual para indicar el tipo de seccion
// @param value - string | number - El valor del tipo de seccion
// @returns - ReactNode - Un badge visual para indicar el tipo de seccion
export const SectionTypeBadge = ({ value }: { value: string | number }) => {
	const resolved = resolveSectionType(value);
	const isStorage = resolved?.textValue === SectionTypeEnum.Storage.textValue;
	return (
		<Badges
			label={getSectionTypeLabel(value)}
			color={isStorage ? "success" : "gray"}
			className={
				isStorage
					? "bg-emerald-100! border! border-emerald-300! text-emerald-800! dark:bg-emerald-500/15! dark:border-emerald-500/40! dark:text-emerald-400!"
					: "bg-blue-100! border! border-blue-300! text-blue-800! dark:bg-blue-500/10! dark:border-blue-400/30! dark:text-blue-300!"
			}
		/>
	);
};

// Esta funcion Representa un badge visual para indicar el tipo de almacenamiento de una seccion
// @param value - string | number - El valor del tipo de almacenamiento de una seccion
// @returns - ReactNode - Un badge visual para indicar el tipo de almacenamiento de una seccion
export const SectionStorageTypeBadge = ({
	value,
}: {
	value: string | number;
}) => {
	const resolved = resolveSectionStorageType(value);

	let className =
		"bg-neutral-200! border! border-neutral-300! text-neutral-800! dark:bg-slate-500/15! dark:border-slate-400/30! dark:text-slate-300!";

	if (resolved?.textValue === SectionStorageTypeEnum.Racks.textValue) {
		className =
			"bg-violet-100! border! border-violet-300! text-violet-800! dark:bg-violet-500/15! dark:border-violet-400/40! dark:text-violet-300!";
	} else if (resolved?.textValue === SectionStorageTypeEnum.Lots.textValue) {
		className =
			"bg-amber-100! border! border-amber-300! text-amber-900! dark:bg-amber-500/15! dark:border-amber-400/40! dark:text-amber-300!";
	}

	return (
		<Badges
			label={getSectionStorageTypeLabel(value)}
			color="transparent"
			className={className}
		/>
	);
};
// Esta funcion Representa un badge visual para indicar el estado de un rack
// @param value - string  - El valor del estado del rack
// @returns - ReactNode - Un badge visual para indicar el estado de un rack
export const RackStatusBadge = ({
	value,
}: {
	value: string | number | null;
}) => {
	const status = resolveRackStatus(value ?? "");

	switch (status?.textValue) {
		case RackStatusEnum.Available.textValue:
			return (
				<Badges
					label={RackStatusEnum.Available.label}
					color="transparent"
					className="bg-emerald-100! text-emerald-800! border! border-emerald-300! dark:bg-emerald-500/15! dark:text-emerald-400! dark:border-emerald-500/40!"
				/>
			);
		case RackStatusEnum.Occupied.textValue:
			return (
				<Badges
					label={RackStatusEnum.Occupied.label}
					color="info"
					className="bg-blue-100! border! border-blue-300! text-blue-800! dark:bg-[#123C69]! dark:border-[#2F6FB2]! dark:text-[#D6ECFF]!"
				/>
			);
		case RackStatusEnum.UnderMaintenance.textValue:
			return (
				<Badges
					label={RackStatusEnum.UnderMaintenance.label}
					color="warning"
					className="bg-amber-100! border! border-amber-300! text-amber-900! dark:bg-[#3a2c0a]! dark:border-[#5c4a12]! dark:text-[#fbbf24]!"
				/>
			);
		case RackStatusEnum.Blocked.textValue:
			return (
				<Badges
					label={RackStatusEnum.Blocked.label}
					color="error"
					className="bg-red-100! border! border-red-300! text-red-800! dark:bg-[#3a1d1d]! dark:border-[#5c2424]! dark:text-[#f87171]!"
				/>
			);
		default:
			return (
				<Badges
					label={getRackStatusLabel(value ?? "")}
					color="gray"
					className="bg-neutral-200! border! border-neutral-300! text-neutral-800! dark:bg-slate-800! dark:border-slate-700! dark:text-slate-400!"
				/>
			);
	}
};

// Esta funcion Representa un badge visual para indicar el perfil de uso del rack
// @param value - string | number - El valor del perfil de uso del rack
// @returns - ReactNode - Un badge visual para indicar el perfil de uso del rack
export const RackUsageProfileBadge = ({
	value,
}: {
	value: string | number | null;
}) => {
	const profile = resolveRackUsageProfile(value ?? "");

	switch (profile?.textValue) {
		case RackUsageProfileEnum.ActiveFlow.textValue:
			return (
				<Badges
					label={RackUsageProfileEnum.ActiveFlow.label}
					color="transparent"
					className="bg-cyan-100! text-cyan-900! border! border-cyan-300! dark:bg-cyan-500/15! dark:text-cyan-300! dark:border-cyan-400/40!"
				/>
			);
		case RackUsageProfileEnum.StaticHold.textValue:
			return (
				<Badges
					label={RackUsageProfileEnum.StaticHold.label}
					color="transparent"
					className="bg-purple-100! text-purple-900! border! border-purple-300! dark:bg-purple-500/15! dark:text-purple-300! dark:border-purple-400/40!"
				/>
			);
		default:
			return (
				<Badges
					label={getRackUsageProfileLabel(value ?? "")}
					color="gray"
					className="bg-neutral-200! border! border-neutral-300! text-neutral-800! dark:bg-slate-800! dark:border-slate-700! dark:text-slate-400!"
				/>
			);
	}
};

// Esta funco Representa un badge visual para indicar si el estado es activo o inactivo
// @param isActive - boolean - Indica si el estado es activo o inactivo
// @returns - ReactNode - Un badge visual para indicar si el estado es activo o inactivo
export const ActiveStatusBadge = ({ isActive }: { isActive: boolean }) =>
	isActive ? (
		<Badges
			label="Activa"
			color="success"
			className="bg-emerald-100! border! border-emerald-300! text-emerald-800! dark:bg-[#132a22]! dark:border-[#1b3b30]! dark:text-[#4ade80]!"
		/>
	) : (
		<Badges
			label="Inactiva"
			color="gray"
			className="bg-neutral-200! border! border-neutral-300! text-neutral-800! dark:bg-slate-800! dark:border-slate-700! dark:text-slate-400!"
		/>
	);

// Esta funcion representa un check visual para indicar si un tramo admite estibado (apilado)
// @param allowsStacking - boolean - Indica si el tramo permite estibado
// @returns - ReactNode - Un check cuando el tramo permite estibado, vacio en caso contrario
export const StackingBadge = ({ allowsStacking }: { allowsStacking: boolean }) =>
	allowsStacking ? (
		<Check className="h-5 w-5 text-emerald-600 dark:text-[#4ade80]" aria-label="Permite estibado" />
	) : null;
