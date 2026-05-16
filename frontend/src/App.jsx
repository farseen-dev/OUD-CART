import { Outlet, useLocation } from "react-router";
import { AnimatePresence } from "framer-motion";
import { AppShell } from "./components/layout/AppShell";
import { CursorGlow } from "./components/layout/CursorGlow";
import { LuxuryLoader } from "./components/layout/LuxuryLoader";
import { PageTransition } from "./components/layout/PageTransition";
import { ScrollProgress } from "./components/layout/ScrollProgress";
import { useLenis } from "./hooks/useLenis";

function AnimatedOutlet() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <PageTransition key={location.pathname}>
        <Outlet />
      </PageTransition>
    </AnimatePresence>
  );
}

export function App() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin");
  useLenis(!isAdminRoute);

  return (
    <>
      <LuxuryLoader />
      <CursorGlow />
      <ScrollProgress />
      <AppShell>
        <AnimatedOutlet />
      </AppShell>
    </>
  );
}
