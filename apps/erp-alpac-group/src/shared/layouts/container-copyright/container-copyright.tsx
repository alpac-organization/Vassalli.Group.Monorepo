import { Outlet } from "react-router-dom";
import { CopyRight } from "@app/shared/components/copy-right/copy-right";
import { AnimatePresence } from "framer-motion";

export const ContainerCopyright = () => {
  return (
    <div className="flex flex-col min-h-screen w-full">
      <main className="grow flex flex-col w-full">
        <AnimatePresence mode="wait">
          <Outlet />
        </AnimatePresence>
      </main>

      <footer className="w-full py-4 block mt-auto bg-white/70 dark:bg-transparent border-t border-t-ui-border">
        <div className="container mx-auto px-4 text-center">
          <CopyRight />
        </div>
      </footer>
    </div>
  );
};
