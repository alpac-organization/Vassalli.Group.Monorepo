import { useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { SliderProps } from "./slider.type";

const slideVariants = {
  enter: (direction: number) => ({
    x: direction >= 0 ? 56 : -56,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction >= 0 ? -56 : 56,
    opacity: 0,
  }),
};

export function Slider({
  items,
  activeIndex,
  defaultIndex = 0,
  onIndexChange,
  showTabs = true,
  showArrows = true,
  showDots = true,
  className = "",
  slideClassName = "",
}: SliderProps) {
  const [internalIndex, setInternalIndex] = useState(defaultIndex);
  const [direction, setDirection] = useState(1);

  const isControlled = activeIndex !== undefined;
  const rawIndex = isControlled ? activeIndex : internalIndex;
  const safeIndex =
    items.length > 0 ? Math.max(0, Math.min(rawIndex, items.length - 1)) : 0;

  const goToIndex = (nextIndex: number) => {
    if (items.length === 0 || nextIndex === safeIndex) return;
    setDirection(nextIndex > safeIndex ? 1 : -1);
    if (!isControlled) {
      setInternalIndex(nextIndex);
    }
    onIndexChange?.(nextIndex);
  };

  const handlePrev = () => {
    if (items.length <= 1) return;
    const nextIndex = safeIndex <= 0 ? items.length - 1 : safeIndex - 1;
    setDirection(-1);
    if (!isControlled) {
      setInternalIndex(nextIndex);
    }
    onIndexChange?.(nextIndex);
  };

  const handleNext = () => {
    if (items.length <= 1) return;
    const nextIndex = safeIndex >= items.length - 1 ? 0 : safeIndex + 1;
    setDirection(1);
    if (!isControlled) {
      setInternalIndex(nextIndex);
    }
    onIndexChange?.(nextIndex);
  };

  if (items.length === 0) return null;

  const activeItem = items[safeIndex];
  const hasMultiple = items.length > 1;

  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      {hasMultiple && (showTabs || showArrows) ? (
        <div className="flex items-center gap-2">
          {showArrows ? (
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Slide anterior"
              className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-alpac-primary-400 hover:text-alpac-primary-600 dark:border-neutral-600 dark:bg-white/[0.03] dark:text-slate-300 dark:hover:border-alpac-primary-400 cursor-pointer"
            >
              <ChevronLeft size={16} className="sm:h-[18px] sm:w-[18px]" />
            </button>
          ) : null}

          {showTabs ? (
            <div className="flex flex-1 items-center gap-1.5 sm:gap-2 overflow-x-auto py-0.5 scroll-smooth snap-x">
              {items.map((item, idx) => {
                const isSelected = idx === safeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => goToIndex(idx)}
                    className={`flex shrink-0 snap-start items-center gap-1.5 sm:gap-2 rounded-xl border px-2.5 sm:px-3 py-1.5 transition-all cursor-pointer ${
                      isSelected
                        ? "border-alpac-primary-500 bg-alpac-primary-500/10 text-slate-900 dark:border-alpac-primary-400 dark:text-white"
                        : "border-slate-200 bg-white text-slate-600 opacity-75 hover:opacity-100 dark:border-neutral-700 dark:bg-white/[0.02] dark:text-slate-300"
                    }`}
                  >
                    {item.icon ? <span className="shrink-0">{item.icon}</span> : null}
                    {item.label ? (
                      <span className="whitespace-nowrap text-[11px] sm:text-xs font-semibold">
                        {item.label}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex-1" />
          )}

          {showArrows ? (
            <button
              type="button"
              onClick={handleNext}
              aria-label="Siguiente slide"
              className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-alpac-primary-400 hover:text-alpac-primary-600 dark:border-neutral-600 dark:bg-white/[0.03] dark:text-slate-300 dark:hover:border-alpac-primary-400 cursor-pointer"
            >
              <ChevronRight size={16} className="sm:h-[18px] sm:w-[18px]" />
            </button>
          ) : null}
        </div>
      ) : null}

      <div className={`relative overflow-hidden ${slideClassName}`}>
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <m.div
            key={activeItem.id}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              x: { type: "spring", stiffness: 360, damping: 32 },
              opacity: { duration: 0.18 },
            }}
          >
            {activeItem.content}
          </m.div>
        </AnimatePresence>
      </div>

      {hasMultiple && showDots ? (
        <div className="flex items-center justify-center gap-1.5 pt-1">
          {items.map((item, idx) => (
            <button
              key={`dot-${item.id}`}
              type="button"
              aria-label={`Ir a ${item.label || idx + 1}`}
              onClick={() => goToIndex(idx)}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                idx === safeIndex
                  ? "w-5 bg-alpac-primary-500 dark:bg-alpac-primary-400"
                  : "w-1.5 bg-slate-300 dark:bg-neutral-600"
              }`}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
