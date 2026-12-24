import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

/** `QueryClient` nuevo por árbol, sin reintentos, para los wrappers de test a medida. */
export const TestQueryProvider = ({ children }) => {
  const [client] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: false } } }),
  );
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
};
