import { motion } from "framer-motion";
import type { FormLayoutProps } from "./form-layout.type";

import Logo from "../../../assets/logos/color/vasalli-neutral-logo.png";
import { CopyRight } from "@app/shared/components/copy-right/copy-right";

export const FormLayout = ({
  title = "Bienvenido",
  imageUrl = Logo,
  copyrightEntityName = "Grupo Vassalli",
  children,
}: FormLayoutProps) => {
  return (
    <div
      data-theme="light"
      style={{ colorScheme: "light" }}
      className="flex h-full w-full items-stretch justify-center overflow-hidden md:items-center md:p-4 [@media(max-height:700px)]:md:p-3 [@media(max-height:600px)]:md:p-2"
    >
      <div className="relative flex h-full max-h-full w-full flex-col justify-between overflow-hidden bg-white px-6 py-5 transition-all duration-300 sm:px-8 md:h-auto md:w-full md:max-w-[26rem] md:rounded-[24px] md:bg-white/97 md:px-9 md:py-8 md:shadow-[0_30px_80px_-15px_rgba(0,0,0,0.65)] md:ring-1 md:ring-white/50 md:backdrop-blur-md [@media(max-width:1440px)]:md:max-w-[22rem] [@media(max-height:780px)]:md:max-w-[22rem] [@media(max-height:780px)]:md:px-6 [@media(max-height:780px)]:md:py-5 [@media(max-height:660px)]:md:max-w-[20.5rem] [@media(max-height:660px)]:md:px-5 [@media(max-height:660px)]:md:py-4 [@media(max-height:580px)]:px-4 [@media(max-height:580px)]:py-3 [@media(max-height:580px)]:md:max-w-[19.5rem]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:16px_16px] [mask-image:linear-gradient(to_bottom,rgba(0,0,0,0.45),transparent)] [@media(max-height:680px)]:h-24"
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

          <div className="relative inline-flex items-end justify-center">
            <h1 className="m-0 text-[clamp(1.1rem,2.4dvh,1.45rem)] font-bold tracking-tight text-neutral-900">
              {title}
            </h1>
            {/* Muñequito de nieve animado apoyándose sobre "Bienvenido" */}
            <motion.svg
              aria-hidden="true"
              viewBox="0 0 48 56"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              animate={{ rotate: [-4, 3, -4], y: [0, -1.5, 0] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
              style={{ transformOrigin: "bottom center" }}
              className="pointer-events-none -ml-0.5 mb-0.5 h-8 w-8 shrink-0 select-none drop-shadow-sm [@media(max-height:660px)]:h-7 [@media(max-height:660px)]:w-7"
            >
              {/* Base */}
              <circle cx="26" cy="43" r="10.5" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.2" />
              {/* Torso inclinado hacia la izquierda (apoyado en el texto) */}
              <circle cx="24.5" cy="29.5" r="7.8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
              {/* Brazo izquierdo apoyándose sobre "Bienvenido" */}
              <path d="M17.5 29.5 L7.5 34.5 M11.5 32.5 L9 29.5" stroke="#78350F" strokeWidth="1.9" strokeLinecap="round" />
              {/* Brazo derecho saludando */}
              <motion.path
                d="M31.5 28.5 L40 22 M36.5 24.5 L39 20.5"
                stroke="#78350F"
                strokeWidth="1.9"
                strokeLinecap="round"
                animate={{ rotate: [0, 12, -4, 0] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                style={{ transformOrigin: "31.5px 28.5px" }}
              />
              {/* Botones */}
              <circle cx="24" cy="28" r="1.2" fill="#1E293B" />
              <circle cx="24.5" cy="32" r="1.2" fill="#1E293B" />
              {/* Bufanda roja */}
              <rect x="17.5" y="21.5" width="13.5" height="3.2" rx="1.6" fill="#DC2626" />
              <rect x="27" y="23.5" width="3.2" height="7" rx="1.4" fill="#B91C1C" />
              {/* Cabeza */}
              <circle cx="23.5" cy="16.5" r="5.8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
              {/* Ojos */}
              <circle cx="21.5" cy="15.3" r="1" fill="#0F172A" />
              <circle cx="25.2" cy="15.3" r="1" fill="#0F172A" />
              {/* Nariz zanahoria */}
              <path d="M23.2 16.7 L17.5 17.8 L23.2 18.6 Z" fill="#F97316" />
              {/* Sombrero de copa */}
              <rect x="16.5" y="10.2" width="14" height="2.2" rx="1.1" fill="#0F172A" />
              <rect x="19" y="3.5" width="9" height="7.2" rx="1.5" fill="#0F172A" />
              <rect x="19" y="8.4" width="9" height="1.8" fill="#DC2626" />
            </motion.svg>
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
          <p className="mt-1 text-center text-[11px] font-medium tracking-wide text-slate-600">
            <span className="text-amber-500">✦</span> ¡Feliz Navidad!{" "}
            <span className="text-amber-500">✦</span>
          </p>
        </footer>
      </div>
    </div>
  );
};
