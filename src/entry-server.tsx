import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppRoutes } from "./AppRoutes";
import "./i18n";

/**
 * Server-side render entry. Used by scripts/prerender-seo.ts at build time
 * to produce real HTML for each public route. The client still mounts via
 * createRoot, so this output is purely for crawlers / no-JS visitors.
 */
export function render(url: string): { html: string } {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  });
  const html = renderToString(
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <StaticRouter location={url}>
          <AppRoutes />
        </StaticRouter>
      </TooltipProvider>
    </QueryClientProvider>,
  );
  return { html };
}
