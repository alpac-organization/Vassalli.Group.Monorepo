import { motion, useReducedMotion } from "framer-motion";
import { PartyPopper, Sparkles } from "lucide-react";
import type { FormLayoutProps } from "./form-layout.type";

import Logo from "../../../assets/logos/color/vasalli-neutral-logo.png";
import { CopyRight } from "@app/shared/components/copy-right/copy-right";
import { useNewYearSeason } from "@app/shared/utils/new-year-season.utils";

export const FormLayout = ({
  title = "Bienvenido",
  imageUrl = Logo,
  copyrightEntityName = "Grupo Vassalli",
  newYearDecorationPaused = false,
  children,
}: FormLayoutProps) => {
  const { active: isNewYearActive, greeting: newYearGreeting } = useNewYearSeason();
  const shouldReduceMotion = useReducedMotion();
  const isDecorationStill = Boolean(shouldReduceMotion) || newYearDecorationPaused;

  return (
    <div className="flex h-full w-full items-stretch justify-center overflow-hidden md:items-center md:p-4 [@media(max-height:700px)]:md:p-3 [@media(max-height:600px)]:md:p-2">
      <div
        data-login-card=""
        className={`relative flex h-full max-h-full w-full flex-col justify-between overflow-hidden bg-white px-6 py-5 transition-all duration-300 sm:px-8 md:h-auto md:w-full md:max-w-[26rem] md:rounded-[24px] md:bg-white/97 md:px-9 md:py-8 md:shadow-[0_30px_80px_-15px_rgba(0,0,0,0.65)] md:ring-1 md:backdrop-blur-md [@media(max-width:1440px)]:md:max-w-[22rem] [@media(max-height:780px)]:md:max-w-[22rem] [@media(max-height:780px)]:md:px-6 [@media(max-height:780px)]:md:py-5 [@media(max-height:660px)]:md:max-w-[20.5rem] [@media(max-height:660px)]:md:px-5 [@media(max-height:660px)]:md:py-4 [@media(max-height:580px)]:px-4 [@media(max-height:580px)]:py-3 [@media(max-height:580px)]:md:max-w-[19.5rem] ${
          isNewYearActive ? "md:ring-amber-200/80" : "md:ring-white/50"
        }`}
      >
        {isNewYearActive && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-20"
          >
            <div className="h-[3px] w-full bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-600" />
            <Sparkles className="absolute top-2 left-3 h-3.5 w-3.5 text-amber-500/80 [@media(max-height:660px)]:hidden" />
            <Sparkles className="absolute top-2 right-3 h-3.5 w-3.5 text-amber-500/80 [@media(max-height:660px)]:hidden" />
          </div>
        )}

        <div
          aria-hidden
          className={`pointer-events-none absolute inset-x-0 top-0 h-32 [background-size:16px_16px] [mask-image:linear-gradient(to_bottom,rgba(0,0,0,0.45),transparent)] [@media(max-height:680px)]:h-24 ${
            isNewYearActive
              ? "bg-[radial-gradient(#fcd34d_1px,transparent_1px)]"
              : "bg-[radial-gradient(#cbd5e1_1px,transparent_1px)]"
          }`}
        />

        <header className="relative z-10 flex shrink-0 flex-col items-center pt-1 text-center md:pt-0">
          <div className="mb-3 flex h-[clamp(2.25rem,6.5dvh,4.25rem)] w-[clamp(6.75rem,17dvh,10rem)] items-center justify-center [@media(max-height:680px)]:mb-1.5">
            <div
              key={imageUrl}
              className="h-full w-full bg-contain bg-center bg-no-repeat transition-all duration-500 ease-out"
              style={{ backgroundImage: `url(${imageUrl})` }}
            />
          </div>

          <span className="mb-1.5 inline-flex items-center rounded-full border border-neutral-200 bg-neutral-50 px-3 py-0.5 text-[10.5px] font-medium tracking-wide text-neutral-500 uppercase [@media(max-height:660px)]:mb-1 [@media(max-height:660px)]:text-[9.5px]">
            Plataforma Corporativa
          </span>

          <div className="relative inline-flex items-center justify-center gap-2">
            <h1 className="m-0 text-[clamp(1.1rem,2.4dvh,1.45rem)] font-bold tracking-tight text-neutral-900">
              {title}
            </h1>
            {isNewYearActive && (
              <span
                aria-hidden="true"
                className="pointer-events-none relative inline-flex h-8 w-8 shrink-0 select-none items-center justify-center [@media(max-height:660px)]:h-7 [@media(max-height:660px)]:w-7"
              >
                <motion.span
                  className="inline-flex"
                  style={{ transformOrigin: "bottom center" }}
                  animate={
                    isDecorationStill
                      ? { rotate: -10, y: 0 }
                      : { rotate: [-10, 8, -10], y: [0, -2, 0] }
                  }
                  transition={
                    isDecorationStill
                      ? { duration: 0 }
                      : { duration: 3.2, repeat: Infinity, ease: "easeInOut" }
                  }
                >
                  <PartyPopper
                    strokeWidth={1.8}
                    className="h-7 w-7 text-amber-500 drop-shadow-[0_2px_6px_rgba(245,158,11,0.35)] [@media(max-height:660px)]:h-6 [@media(max-height:660px)]:w-6"
                  />
                </motion.span>
                <motion.span
                  className="absolute -top-1 right-0 text-amber-400"
                  animate={
                    isDecorationStill
                      ? { opacity: 0.9, scale: 1 }
                      : { opacity: [0.6, 1, 0.6], scale: [0.92, 1.1, 0.92] }
                  }
                  transition={
                    isDecorationStill
                      ? { duration: 0 }
                      : { duration: 2.6, repeat: Infinity, ease: "easeInOut" }
                  }
                >
                  <Sparkles className="h-3.5 w-3.5" />
                </motion.span>
              </span>
            )}
          </div>
          <p className="m-0 mt-0.5 text-[13px] leading-snug text-neutral-500 [@media(max-width:1440px)]:text-[11.5px] [@media(max-height:780px)]:text-[11.5px] [@media(max-height:660px)]:text-[10.5px]">
            Accede con tu cuenta a{" "}
            <span className="font-semibold text-neutral-800">
              {copyrightEntityName}
            </span>
          </p>
        </header>

        <div className="relative z-10 my-auto flex w-full flex-col py-4 text-neutral-900 md:my-0 md:pt-5 md:pb-4 [@media(max-height:760px)]:md:pt-4 [@media(max-height:760px)]:md:pb-3 [@media(max-height:660px)]:py-2.5 [@media(max-height:580px)]:py-2">
          {children}
        </div>

        <footer className="relative z-10 shrink-0 border-t border-neutral-100 pt-3 [@media(max-height:760px)]:pt-2 [@media(max-height:760px)]:[&_*]:text-[11px]! [@media(max-height:660px)]:[&_*]:text-[10px]!">
          <CopyRight />
          {isNewYearActive && (
            <p className="mt-1 text-center text-[11px] font-medium tracking-wide">
              <span aria-hidden="true" className="text-amber-600">
                ✦
              </span>{" "}
              <span className="bg-gradient-to-r from-amber-700 via-yellow-700 to-amber-800 bg-clip-text text-transparent forced-colors:text-amber-700">
                {newYearGreeting}
              </span>{" "}
              <span aria-hidden="true" className="text-amber-600">
                ✦
              </span>
            </p>
          )}
        </footer>
      </div>
    </div>
  );
};
