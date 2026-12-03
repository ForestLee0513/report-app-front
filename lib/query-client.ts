import { isAxiosError } from "axios";
import { QueryClient } from "@tanstack/react-query";

const shouldRetryQuery = (failureCount: number, error: unknown) =>
  (!isAxiosError(error) || (error.response?.status ?? 500) >= 500) && failureCount < 3;

let browserQueryClient: QueryClient | undefined;

export function getQueryClient() {
  if (typeof window === "undefined") {
    return new QueryClient({
      defaultOptions: {
        queries: { retry: shouldRetryQuery },
      },
    });
  }

  browserQueryClient ??= new QueryClient({
    defaultOptions: {
      queries: { retry: shouldRetryQuery, staleTime: 30_000 },
    },
  });

  return browserQueryClient;
}
