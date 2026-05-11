import { useEffect, useState, type VideoHTMLAttributes } from "react";

type Status = "checking" | "ok" | "invalid" | "error";

/**
 * Validates that a URL points to a real MP4 by fetching the first bytes
 * and checking the `ftyp` ISO Base Media File Format signature
 * (bytes 4-7 of the file). Falls back to a friendly placeholder if the
 * file is missing, an HTML error page, or otherwise not a valid MP4.
 */
async function validateMp4(url: string, signal: AbortSignal): Promise<boolean> {
  try {
    const res = await fetch(url, {
      method: "GET",
      headers: { Range: "bytes=0-31" },
      signal,
    });
    if (!res.ok && res.status !== 206) return false;
    const ct = res.headers.get("content-type") ?? "";
    if (ct.includes("text/html")) return false;
    const buf = new Uint8Array(await res.arrayBuffer());
    if (buf.length < 8) return false;
    // ASCII "ftyp" at offset 4
    return (
      buf[4] === 0x66 && buf[5] === 0x74 && buf[6] === 0x79 && buf[7] === 0x70
    );
  } catch {
    return false;
  }
}

interface SafeVideoProps extends VideoHTMLAttributes<HTMLVideoElement> {
  src: string;
  fallbackMessage?: string;
}

export function SafeVideo({
  src,
  fallbackMessage = "Video unavailable",
  className,
  ...rest
}: SafeVideoProps) {
  const [status, setStatus] = useState<Status>("checking");

  useEffect(() => {
    const ac = new AbortController();
    setStatus("checking");
    validateMp4(src, ac.signal).then((ok) =>
      setStatus(ok ? "ok" : "invalid"),
    );
    return () => ac.abort();
  }, [src]);

  if (status === "checking") {
    return (
      <div
        className={`flex aspect-video w-full items-center justify-center bg-muted text-sm text-muted-foreground ${className ?? ""}`}
        role="status"
        aria-live="polite"
      >
        Loading video…
      </div>
    );
  }

  if (status === "invalid" || status === "error") {
    return (
      <div
        className={`flex aspect-video w-full items-center justify-center bg-muted text-sm italic text-muted-foreground ${className ?? ""}`}
        role="alert"
      >
        {fallbackMessage}
      </div>
    );
  }

  return (
    <video
      src={src}
      className={className}
      onError={() => setStatus("error")}
      {...rest}
    />
  );
}
