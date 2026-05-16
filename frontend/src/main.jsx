import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router";
import { router } from "./app/router";
import { AppProviders } from "./components/providers/AppProviders";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AppProviders>
      <RouterProvider
        router={router}
        fallbackElement={
          <div className="flex min-h-screen items-center justify-center bg-[#050403] text-sm uppercase tracking-[0.28em] text-[#d7bd86]">
            Loading
          </div>
        }
      />
    </AppProviders>
  </StrictMode>,
);
