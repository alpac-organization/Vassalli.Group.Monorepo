import type { ReactNode } from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from "lucide-react";

export type BannerVariant = "info" | "warning" | "error" | "success";

export interface BannerProps {
   variant?: BannerVariant;
   title: string;
   description: string | ReactNode;
}

export const variants: Record<BannerVariant, any> = {
   info: {
      base: "border-blue-200 from-blue-50/90 dark:border-blue-500/20 dark:from-blue-500/10",
      iconBg: "bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400",
      title: "text-blue-700 dark:text-blue-400",
      icon: Info,
   },
   warning: {
      base: "border-amber-200 from-amber-50/90 dark:border-amber-500/20 dark:from-amber-500/10",
      iconBg: "bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400",
      title: "text-amber-700 dark:text-amber-400",
      icon: AlertTriangle,
   },
   error: {
      base: "border-red-200 from-red-50/90 dark:border-red-500/20 dark:from-red-500/10",
      iconBg: "bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-400",
      title: "text-red-700 dark:text-red-400",
      icon: AlertCircle,
   },
   success: {
      base: "border-emerald-200 from-emerald-50/90 dark:border-emerald-500/20 dark:from-emerald-500/10",
      iconBg: "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400",
      title: "text-emerald-700 dark:text-emerald-400",
      icon: CheckCircle2,
   },
};