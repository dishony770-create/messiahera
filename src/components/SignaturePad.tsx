import SignatureCanvas from "react-signature-canvas";
import { useRef, useEffect, useState, forwardRef, useImperativeHandle, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Eraser } from "lucide-react";

export type SignaturePadHandle = {
  isEmpty: () => boolean;
  toDataURL: () => string;
  clear: () => void;
};

export const SignaturePad = forwardRef<SignaturePadHandle, { onChange?: () => void }>(
  ({ onChange }, ref) => {
    const { t } = useTranslation("common");
    const sigRef = useRef<SignatureCanvas | null>(null);
    const wrapperRef = useRef<HTMLDivElement | null>(null);
    const [penColor, setPenColor] = useState<string>("#111111");


    useImperativeHandle(ref, () => ({
      isEmpty: () => sigRef.current?.isEmpty() ?? true,
      toDataURL: () => sigRef.current?.getCanvas().toDataURL("image/png") ?? "",
      clear: () => sigRef.current?.clear(),
    }));

    // Resize the canvas drawing buffer to match its CSS box, scaled by DPR,
    // so pointer/touch coordinates align with what the user draws.
    const resizeCanvas = useCallback(() => {
      const wrapper = wrapperRef.current;
      const sig = sigRef.current;
      if (!wrapper || !sig) return;
      const canvas = sig.getCanvas();
      const ratio = window.devicePixelRatio || 1;
      const { clientWidth, clientHeight } = wrapper;
      if (clientWidth === 0 || clientHeight === 0) return;
      // Preserve current strokes
      const data = sig.isEmpty() ? null : sig.toData();
      canvas.width = clientWidth * ratio;
      canvas.height = clientHeight * ratio;
      canvas.style.width = `${clientWidth}px`;
      canvas.style.height = `${clientHeight}px`;
      const ctx = canvas.getContext("2d");
      ctx?.scale(ratio, ratio);
      if (data) sig.fromData(data);
    }, []);

    useEffect(() => {
      // Resolve the actual foreground color from the live DOM (not the CSS var literal).
      const el = wrapperRef.current;
      if (el) {
        const color = getComputedStyle(el).color;
        if (color) setPenColor(color);
      }
      resizeCanvas();
      const ro = new ResizeObserver(() => resizeCanvas());
      if (wrapperRef.current) ro.observe(wrapperRef.current);
      window.addEventListener("orientationchange", resizeCanvas);
      return () => {
        ro.disconnect();
        window.removeEventListener("orientationchange", resizeCanvas);
      };
    }, [resizeCanvas]);

    return (
      <div className="space-y-2">
        <div
          ref={wrapperRef}
          className="h-44 w-full overflow-hidden rounded-md border-2 border-dashed border-accent/40 bg-background text-foreground"
        >
          <SignatureCanvas
            ref={(r) => {
              sigRef.current = r;
            }}
            penColor={penColor}
            backgroundColor="rgba(0,0,0,0)"
            canvasProps={{
              className: "block h-full w-full cursor-crosshair touch-none",
              "aria-label": "Signature pad",
            }}
            onEnd={() => onChange?.()}
          />
        </div>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{t("signHere")}</span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              sigRef.current?.clear();
              onChange?.();
            }}
          >
            <Eraser className="mr-1 h-3.5 w-3.5" /> Clear
          </Button>
        </div>
      </div>
    );
  },
);
SignaturePad.displayName = "SignaturePad";
