import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import type { ScrollAreaProps } from "./scroll-area.types";

const SLEEK_SCROLLBAR_CLASS =
   "[scrollbar-width:thin] [scrollbar-color:rgba(148,163,184,0.45)_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300/80 hover:[&::-webkit-scrollbar-thumb]:bg-slate-400 dark:[&::-webkit-scrollbar-thumb]:bg-slate-600/80 dark:hover:[&::-webkit-scrollbar-thumb]:bg-slate-500";

export const ScrollArea = ({
   children,
   className = "",
   contentClassName = "",
   fadeClassName = "from-white via-white/80 to-transparent dark:from-[#272b34] dark:via-[#272b34]/80",
   showHint = true,
   hintLabel = "Ver más abajo",
   scrollStep = 200,
}: ScrollAreaProps) => {
   const containerRef = useRef<HTMLDivElement | null>(null);
   const [canScrollDown, setCanScrollDown] = useState(false);

   const updateScrollState = useCallback(() => {
      const el = containerRef.current;
      if (!el) {
         setCanScrollDown(false);
         return;
      }
      const remaining = el.scrollHeight - el.scrollTop - el.clientHeight;
      setCanScrollDown(remaining > 8);
   }, []);

   useEffect(() => {
      const el = containerRef.current;
      if (!el) return;

      const frame = requestAnimationFrame(updateScrollState);

      const resizeObserver = new ResizeObserver(updateScrollState);
      resizeObserver.observe(el);

      const mutationObserver = new MutationObserver(updateScrollState);
      mutationObserver.observe(el, {
         childList: true,
         subtree: true,
         attributes: true,
      });

      window.addEventListener("resize", updateScrollState);

      return () => {
         cancelAnimationFrame(frame);
         resizeObserver.disconnect();
         mutationObserver.disconnect();
         window.removeEventListener("resize", updateScrollState);
      };
   }, [updateScrollState]);

   const handleHintClick = () => {
      containerRef.current?.scrollBy({
         top: scrollStep,
         behavior: "smooth",
      });
   };

   return (
      <div className={`relative flex min-h-0 flex-1 flex-col overflow-hidden ${className}`}>
         <div
            ref={containerRef}
            onScroll={updateScrollState}
            className={`min-h-0 flex-1 overflow-y-auto pr-1.5 ${SLEEK_SCROLLBAR_CLASS} ${contentClassName}`}
         >
            {children}
         </div>

         {showHint && (
            <div
               className={`pointer-events-none absolute inset-x-0 bottom-0 flex justify-center bg-gradient-to-t pt-4 pb-1 transition-opacity duration-200 ${fadeClassName} ${
                  canScrollDown ? "opacity-100" : "opacity-0"
               }`}
            >
               <button
                  type="button"
                  tabIndex={canScrollDown ? 0 : -1}
                  onClick={handleHintClick}
                  className={`inline-flex items-center gap-1 rounded-full border border-slate-200/90 bg-white/95 px-2 py-0.5 text-[10.5px] font-medium text-slate-500 shadow-xs backdrop-blur-sm transition-colors hover:border-blue-300 hover:text-blue-600 dark:border-slate-600 dark:bg-slate-800/95 dark:text-slate-300 dark:hover:border-blue-500 dark:hover:text-blue-400 ${
                     canScrollDown ? "pointer-events-auto" : "pointer-events-none"
                  }`}
               >
                  <ChevronDown size={12} className="animate-bounce" />
                  <span>{hintLabel}</span>
               </button>
            </div>
         )}
      </div>
   );
};
