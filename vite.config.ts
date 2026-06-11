import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

const srcPath = path.resolve(__dirname, "./src");
const reactPath = path.resolve(__dirname, "./node_modules/react");
const reactDomPath = path.resolve(__dirname, "./node_modules/react-dom");

// https://vitejs.dev/config/
export default defineConfig(({ mode, isSsrBuild }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: isSsrBuild
      ? ({ "@": srcPath } as Record<string, string>)
      : ({
          "@": srcPath,
          react: reactPath,
          "react-dom": reactDomPath,
          "react/jsx-runtime": path.join(reactPath, "jsx-runtime.js"),
          "react/jsx-dev-runtime": path.join(reactPath, "jsx-dev-runtime.js"),
        } as Record<string, string>),
    dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime", "@tanstack/react-query", "@tanstack/query-core"],
  },
  optimizeDeps: {
    include: ["react", "react-dom", "react/jsx-runtime", "@radix-ui/react-tooltip"],
  },
  // For the SSR build, externalize react & friends so the prerender script and
  // the bundle share the same React instance from node_modules (avoids the
  // "more than one copy of React" hook-dispatcher error).
  ssr: {
    noExternal: true,
    external: [
      "react",
      "react-dom",
      "react-dom/server",
      "react/jsx-runtime",
      "react-router-dom",
      "react-router-dom/server",
      "react-i18next",
      "i18next",
    ],
  },
}));
