export const gateEntryLabelClassName = "text-black! dark:text-white!";

export const gateEntrySectionTitleClassName =
  "m-0! text-[11px] sm:text-[12px] font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200";

export const gateEntryInputClassName =
  "w-full! focus:ring-2! focus:ring-green-50/50! rounded-md! text-[15px]! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600! dark:placeholder:text-slate-500!";

export const footerButtonClass =
  "w-full! sm:w-auto! shrink-0! max-sm:h-9! max-sm:px-2! max-sm:py-1! max-sm:text-[12px]! text-[14px]! sm:text-[15px]! rounded-md! justify-center!";

export const stepVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 24 : -24,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction < 0 ? 24 : -24,
    opacity: 0,
  }),
};
