import { Facebook, Send, MessageCircle, Link2, Check } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { supabase } from "@/integrations/supabase/client";

const trackShare = (channel: string, url: string, title: string) => {
  void supabase.from("share_events").insert({
    channel,
    url,
    title,
    referrer: typeof document !== "undefined" ? document.referrer || null : null,
    user_agent: typeof navigator !== "undefined" ? navigator.userAgent : null,
  });
};

type Props = {
  title: string;
  path: string;
};

const XIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M18.244 2H21l-6.52 7.45L22 22h-6.797l-5.32-6.957L3.8 22H1.04l6.974-7.97L1.5 2h6.97l4.81 6.36L18.244 2Zm-1.19 18.4h1.88L7.04 3.5H5.04l12.014 16.9Z" />
  </svg>
);

export const ShareButtons = ({ title, path }: Props) => {
  const { t } = useTranslation("common");
  const [copied, setCopied] = useState(false);
  const url = typeof window !== "undefined" ? `${window.location.origin}${path}` : path;
  const encodedUrl = encodeURIComponent(url);
  const encodedText = encodeURIComponent(title);

  const links = [
    {
      name: "WhatsApp",
      href: `https://wa.me/?text=${encodedText}%20${encodedUrl}`,
      icon: MessageCircle,
    },
    {
      name: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      icon: Facebook,
    },
    {
      name: "X",
      href: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
      icon: XIcon,
    },
    {
      name: "Telegram",
      href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`,
      icon: Send,
    },
  ];

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      trackShare("copy_link", url, title);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="font-sans text-xs uppercase tracking-[0.3em] text-muted-foreground">
        Share
      </span>
      <div className="flex items-center gap-2">
        {links.map((l) => {
          const Icon = l.icon;
          return (
            <a
              key={l.name}
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Share on ${l.name}`}
              onClick={() => trackShare(l.name.toLowerCase(), url, title)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card/80 text-foreground/75 transition-all hover:border-[hsl(var(--gold-rich))] hover:text-[hsl(var(--gold-rich))] hover:shadow-glow-gold"
            >
              <Icon className="h-4 w-4" />
            </a>
          );
        })}
        <button
          type="button"
          onClick={onCopy}
          aria-label={t("copyLink")}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card/80 text-foreground/75 transition-all hover:border-[hsl(var(--gold-rich))] hover:text-[hsl(var(--gold-rich))] hover:shadow-glow-gold"
        >
          {copied ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
};
