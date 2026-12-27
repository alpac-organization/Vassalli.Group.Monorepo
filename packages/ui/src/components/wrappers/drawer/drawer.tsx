import { useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, m, LazyMotion } from "framer-motion";
import { X } from "lucide-react";
import type { DrawerProps, DrawerSize } from "./drawer.type";

const loadFeatures = () =>
   import("framer-motion").then((res) => res.domAnimation);

const SIZE_CLASSES: Record<DrawerSize, string> = {
   sm: "sm:max-w-[360px]",
   md: "sm:max-w-[400px]",
   lg: "sm:max-w-[500px]",
};

export const Drawer = ({
   isOpen,
   onClose,
   title,
   description,
   icon,
   badge,
   headerActions,
   subHeader,
   footer,
   children,
   position = "right",
   size = "md",
   panelClassName,
   bodyClassName,
   bodyRef,
   onBodyScroll,
}: DrawerProps) => {
   useEffect(() => {
      if (!isOpen) return;

      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";

      const handleKeyDown = (event: KeyboardEvent) => {
         if (event.key === "Escape") {
            onClose();
         }
      };

      document.addEventListener("keydown", handleKeyDown);
      return () => {
         document.body.style.overflow = previousOverflow;
         document.removeEventListener("keydown", handleKeyDown);
      };
   }, [isOpen, onClose]);

   if (typeof document === "undefined") return null;

   const isRight = position === "right";

   return createPortal(
      <LazyMotion features={loadFeatures} strict>
         <AnimatePresence>
            {isOpen && (
               <div
                  className={`fixed inset-0 z-50 flex ${
                     isRight ? "justify-end" : "justify-start"
                  }`}
               >
                  <m.div
                     initial={{ opacity: 0 }}
                     animate={{ opacity: 1 }}
                     exit={{ opacity: 0 }}
                     transition={{ duration: 0.18, ease: "easeOut" }}
                     onClick={onClose}
                     aria-hidden="true"
                     className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
                  />

                  <m.aside
                     role="dialog"
                     aria-modal="true"
                     aria-label={title ?? "Panel lateral"}
                     initial={{ x: isRight ? "100%" : "-100%" }}
                     animate={{ x: 0 }}
                     exit={{ x: isRight ? "100%" : "-100%" }}
                     transition={{
                        type: "spring",
                        damping: 34,
                        stiffness: 360,
                        mass: 0.85,
                     }}
                     className={`relative flex h-dvh w-full ${SIZE_CLASSES[size]} flex-col bg-white text-slate-900 shadow-[0_20px_60px_-10px_rgba(0,0,0,0.6)] dark:bg-[#272b34] dark:text-white ${
                        isRight
                           ? "border-l border-slate-200 dark:border-neutral-700"
                           : "border-r border-slate-200 dark:border-neutral-700"
                     } ${panelClassName ?? ""}`}
                  >
                     <header className="shrink-0 border-b border-slate-200/80 px-5 pt-4 pb-0 dark:border-neutral-700/90">
                        <div className="flex items-center justify-between gap-3 pb-3.5">
                           <div className="flex min-w-0 items-center gap-2.5">
                              {icon && (
                                 <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700 dark:bg-white/[0.06] dark:text-slate-200">
                                    {icon}
                                 </div>
                              )}
                              <div className="min-w-0">
                                 <div className="flex items-center gap-2">
                                    {title && (
                                       <h2 className="m-0! truncate text-[15px] font-semibold tracking-tight text-slate-900 dark:text-white">
                                          {title}
                                       </h2>
                                    )}
                                    {badge}
                                 </div>
                                 {description && (
                                    <p className="m-0! mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                                       {description}
                                    </p>
                                 )}
                              </div>
                           </div>

                           <div className="flex shrink-0 items-center gap-1">
                              {headerActions}
                              <button
                                 type="button"
                                 onClick={onClose}
                                 aria-label="Cerrar panel"
                                 className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-white/[0.07] dark:hover:text-white"
                              >
                                 <X size={17} />
                              </button>
                           </div>
                        </div>

                        {subHeader && <div>{subHeader}</div>}
                     </header>

                     <div
                        ref={bodyRef}
                        onScroll={onBodyScroll}
                        className={`scrollbar-sleek flex-1 overflow-y-auto overscroll-contain ${
                           bodyClassName ?? "p-5"
                        }`}
                     >
                        {children}
                     </div>

                     {footer && (
                        <footer className="shrink-0 border-t border-slate-200/80 px-5 py-2.5 dark:border-neutral-700/90">
                           {footer}
                        </footer>
                     )}
                  </m.aside>
               </div>
            )}
         </AnimatePresence>
      </LazyMotion>,
      document.body,
   );
};
