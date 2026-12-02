import type { ReactNode } from "react";

type ModalFooterProps = {
  children: ReactNode;
};

export const ModalFooter = ({ children }: ModalFooterProps) => (
  <div className="-mx-4 -mb-4 mt-0 shrink-0 rounded-b-xl border-t border-t-slate-300 bg-white px-4 py-4 dark:border-t-neutral-600 dark:bg-[#272b34] sm:-mx-6 sm:-mb-6 sm:px-6">
    <div className="flex w-full flex-wrap justify-end gap-3">{children}</div>
  </div>
);
