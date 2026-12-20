import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./index.css";
import { router } from "./router";
import { FinanceDataProvider } from "./finance/FinanceDataContext";
import { registarPwa } from "./lib/pwaUpdate";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <FinanceDataProvider>
        <RouterProvider router={router} />
      </FinanceDataProvider>
    </QueryClientProvider>
  </StrictMode>,
);

// PWA: cache the app shell (personal data is in IndexedDB) and reload on new deploys.
registarPwa();
