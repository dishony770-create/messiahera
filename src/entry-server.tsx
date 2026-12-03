import { renderToPipeableStream } from "react-dom/server";
import { Writable } from "node:stream";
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
export function render(url: string): Promise<{ html: string }> {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  });
  const app = (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <StaticRouter location={url}>
          <AppRoutes />
        </StaticRouter>
      </TooltipProvider>
    </QueryClientProvider>,
  );
  // Streaming render waits for lazy route chunks (onAllReady), which
  // renderToString cannot, so lazy pages get their full content too.
  return new Promise((resolve, reject) => {
    let html = "";
    const sink = new Writable({
      write(chunk, _enc, cb) { html += chunk.toString(); cb(); },
      final(cb) { resolve({ html }); cb(); },
    });
    const stream = renderToPipeableStream(app, {
      onAllReady() { stream.pipe(sink); },
      onShellError: reject,
      onError() { /* per-component errors are logged by React; keep rendering */ },
    });
    setTimeout(() => { stream.abort(); }, 10000);
  });
}
