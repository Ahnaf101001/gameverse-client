import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import "@fontsource-variable/inter";
import "@fontsource/chakra-petch/latin-600.css";
import "@fontsource/chakra-petch/latin-700.css";
import "react-toastify/dist/ReactToastify.css";
import "./index.css";
import ErrorBoundary from "./components/ErrorBoundary";
import AuthProvider from "./context/AuthProvider";
import CatalogProvider from "./context/CatalogProvider";
import StoreProvider from "./context/StoreProvider";
import { router } from "./router";

// After a new deploy, a tab that is still open asks for files that are gone. Load the new version, once.
window.addEventListener("vite:preloadError", (event) => {
  const last = Number(sessionStorage.getItem("gv_reloaded")) || 0;
  if (Date.now() - last < 30000) return;
  sessionStorage.setItem("gv_reloaded", String(Date.now()));
  event.preventDefault();
  window.location.reload();
});

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ErrorBoundary>
      <AuthProvider>
        <CatalogProvider>
          <StoreProvider>
            <RouterProvider router={router} />
          </StoreProvider>
        </CatalogProvider>
      </AuthProvider>
    </ErrorBoundary>
  </StrictMode>
);
