import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import "./i18n";

createRoot(document.getElementById("root")!).render(<App />);

/* ----------------------------------------------------------------
 * Global scroll-reveal: any element with [data-reveal] gently fades
 * + slides in once it enters the viewport. Re-runs on route change
 * via a MutationObserver so SPA navigation picks up new elements.
 * ---------------------------------------------------------------- */
if (typeof window !== "undefined" && typeof IntersectionObserver !== "undefined") {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add("is-revealed");
          io.unobserve(e.target);
        }
      }
    },
    { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
  );

  const scan = () => {
    document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-revealed)").forEach((el) => {
      if (reduce) {
        el.classList.add("is-revealed");
      } else {
        io.observe(el);
      }
    });
  };

  // Initial pass + ongoing watch for new nodes (route changes, dialogs, etc.)
  const start = () => {
    scan();
    new MutationObserver(() => scan()).observe(document.body, {
      childList: true,
      subtree: true,
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
}
