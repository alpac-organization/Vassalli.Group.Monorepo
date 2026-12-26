import type { NotificationProps } from "@app/shared/components/notification/notification/notification.type";

export const Notification = ({
   title,
   description,
   date,
   time,
   wasRead = true,
   onClick,
}: NotificationProps) => {
   return (
      <button
         type="button"
         onClick={onClick}
         className={`w-full text-left dark:bg-[#272b34]! p-4 rounded-md border mb-3 flex flex-col gap-1 transition-colors cursor-pointer hover:border-blue-500/70 ${
            wasRead
               ? "border-slate-600/60 dark:border-neutral-700 opacity-80"
               : "border-blue-500/60 dark:border-blue-500/50 bg-blue-500/5!"
         }`}
      >
         <div className="flex justify-between items-center gap-2">
            <span className="flex items-center gap-2 min-w-0 text-sm font-bold text-slate-800 dark:text-white">
               {!wasRead && (
                  <span className="h-2 w-2 shrink-0 rounded-full bg-blue-500" />
               )}
               <span className="truncate">{title}</span>
            </span>
            <span className="text-[11px] shrink-0 text-slate-400 dark:text-neutral-500">
               {time}
            </span>
         </div>

         <p className="text-xs text-slate-600 dark:text-gray-400 m-0! break-words">
            {description}
         </p>

         <span className="text-[10px] text-slate-400 dark:text-neutral-500 text-right mt-1">
            {date}
         </span>
      </button>
   );
};