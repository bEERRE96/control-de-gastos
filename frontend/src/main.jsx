import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "./context/AuthContext";
import App from "./App.jsx";
import "./index.css";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000, // durante 30s los datos se consideran "frescos" y no se vuelven a pedir
      retry: (fallos, error) => error?.status >= 500 && fallos < 2, // no reintentar 4xx
      refetchOnWindowFocus: false,
    },
  },
});

// Orden de los providers: Router y QueryClient primero, porque AuthProvider usa useQueryClient
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <App />
        </AuthProvider>
      </QueryClientProvider>
    </BrowserRouter>
  </StrictMode>,
);
