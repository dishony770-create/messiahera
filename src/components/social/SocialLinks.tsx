import { SOCIAL } from "@/lib/social";

export const SOCIAL_LINKS = [
  {
    key: "yt",
    color: "#FF0000",
    label: "YouTube",
    href: SOCIAL.youtube,
    path: "M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8zM9.6 15.6V8.4l6.2 3.6-6.2 3.6z",
  },
  {
    key: "ig",
    color: "#E1306C",
    label: "Instagram",
    href: SOCIAL.instagram,
    path: "M12 2.2c3.2 0 3.6 0 4.8.1 3.3.1 4.8 1.7 4.9 4.9.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 3.2-1.7 4.8-4.9 4.9-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-3.3-.1-4.8-1.7-4.9-4.9C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8C2.4 3.9 4 2.4 7.2 2.3 8.4 2.2 8.8 2.2 12 2.2zM12 0C8.7 0 8.3 0 7.1.1 2.7.3.3 2.7.1 7.1 0 8.3 0 8.7 0 12s0 3.7.1 4.9c.2 4.4 2.6 6.8 7 7C8.3 24 8.7 24 12 24s3.7 0 4.9-.1c4.4-.2 6.8-2.6 7-7 .1-1.2.1-1.6.1-4.9s0-3.7-.1-4.9c-.2-4.4-2.6-6.8-7-7C15.7 0 15.3 0 12 0zm0 5.8a6.2 6.2 0 1 0 0 12.4 6.2 6.2 0 0 0 0-12.4zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.4-11.8a1.4 1.4 0 1 0 0 2.9 1.4 1.4 0 0 0 0-2.9z",
  },
  {
    key: "fb",
    color: "#1877F2",
    label: "Facebook",
    href: SOCIAL.facebook,
    path: "M24 12a12 12 0 1 0-13.9 11.9v-8.4H7.1V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12z",
  },
] as const;

export const SocialIcon = ({ path, className }: { path: string; className?: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
    <path d={path} />
  </svg>
);

type Variant = "pills" | "icons";

/** Social profile links. `pills`: white pills that fill with the platform color on hover. `icons`: 42px circles. */
export const SocialLinks = ({ variant = "icons", className = "" }: { variant?: Variant; className?: string }) => (
  <ul className={`flex flex-wrap gap-3 ${variant === "pills" ? "justify-center" : ""} ${className}`}>
    {SOCIAL_LINKS.map((s) => (
      <li key={s.key}>
        <a
          href={s.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={s.label}
          style={{ ["--brand" as string]: s.color }}
          className={
            variant === "pills"
              ? "group inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 text-sm font-semibold text-foreground shadow-card transition-all hover:-translate-y-0.5 hover:border-[var(--brand)] hover:bg-[var(--brand)] hover:text-white"
              : "grid h-[42px] w-[42px] place-items-center rounded-full bg-secondary text-primary transition-all hover:-translate-y-0.5 hover:bg-brand hover:text-white"
          }
        >
          <SocialIcon
            path={s.path}
            className={variant === "pills" ? "h-[18px] w-[18px] text-[var(--brand)] transition-colors group-hover:text-white" : "h-[18px] w-[18px]"}
          />
          {variant === "pills" && <span>{s.label}</span>}
        </a>
      </li>
    ))}
  </ul>
);
