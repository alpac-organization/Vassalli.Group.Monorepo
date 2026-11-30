import { Avatar } from "@alpac/design-system";
import type { DetailFieldProps } from "@app/shared/components/detail-field/detail-field.types";

export const DetailField = ({
   label,
   value,
   containerClass,
   icon,
   avatar,
   description,
   compact = false,
}: DetailFieldProps) => {
   const isTextValue = typeof value === "string" || value == null;

   const labelClassName = compact ? "text-[11px]!" : "text-[12px]!";
   const valueClassName = compact ? "text-[13px]" : "text-[15px]";
   const descriptionClassName = compact ? "text-[11px]" : "text-xs";
   const iconWrapperClassName = compact
      ? "mx-0.5 my-0.5 mr-2! flex h-7 w-7 shrink-0 items-center justify-center ring-1 ring-slate-200 dark:ring-neutral-600 rounded-full"
      : "mx-1 my-1 mr-3! flex h-9 w-9 shrink-0 items-center justify-center ring-1 ring-slate-200 dark:ring-neutral-600 rounded-full";

   return (
      <div className={`flex w-full max-w-full min-w-0 flex-col ${compact ? "gap-0.5" : "gap-1"} ${containerClass ?? ""}`}>
         <span className={`${labelClassName} font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400`}>
            {label}
         </span>
         <div className="flex w-full min-w-0 max-w-full items-center overflow-hidden">

            {avatar ? (
               <span className={`${compact ? "mx-0.5 my-0.5 mr-2!" : "mx-1 my-1 mr-3!"} flex shrink-0`}>
                  <Avatar
                     hasLabel={false}
                     label={avatar.label}
                     pictureUrl={avatar.pictureUrl}
                  />
               </span>
            ) : (
               !!icon && (
                  <span className={iconWrapperClassName}>
                     {icon}
                  </span>
               )
            )}

            {isTextValue ? (
               description ? (
                  <div className="flex min-w-0 flex-1 flex-col leading-tight">
                     <span className={`overflow-hidden break-all whitespace-normal ${valueClassName} font-semibold text-slate-800 dark:text-slate-100`}>
                        {(typeof value === "string" ? value.trim() : "") || "—"}
                     </span>
                     <span className={`overflow-hidden break-all ${descriptionClassName} text-slate-500 dark:text-slate-400`}>
                        {description}
                     </span>
                  </div>
               ) : (
                  <span className={`min-w-0 flex-1 overflow-hidden break-all whitespace-normal ${valueClassName} font-semibold text-slate-800 dark:text-slate-100`}>
                     {(typeof value === "string" ? value.trim() : "") || "—"}
                  </span>
               )
            ) : (
               value
            )}
         </div>
      </div>
   );
};
