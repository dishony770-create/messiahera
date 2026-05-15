import SignatureCanvas from "react-signature-canvas";
import { useRef, forwardRef, useImperativeHandle } from "react";
import { Button } from "@/components/ui/button";
import { Eraser } from "lucide-react";

export type SignaturePadHandle = {
  isEmpty: () => boolean;
  toDataURL: () => string;
  clear: () => void;
};

export const SignaturePad = forwardRef<SignaturePadHandle, { onChange?: () => void }>(
  ({ onChange }, ref) => {
    const sigRef = useRef<SignatureCanvas | null>(null);

    useImperativeHandle(ref, () => ({
      isEmpty: () => sigRef.current?.isEmpty() ?? true,
      toDataURL: () => sigRef.current?.getCanvas().toDataURL("image/png") ?? "",
      clear: () => sigRef.current?.clear(),
    }));

    return (
      <div className="space-y-2">
        <div className="overflow-hidden rounded-md border-2 border-dashed border-accent/40 bg-background">
          <SignatureCanvas
            ref={(r) => {
              sigRef.current = r;
            }}
            penColor="hsl(var(--foreground))"
            backgroundColor="rgba(0,0,0,0)"
            canvasProps={{
              className: "w-full h-44 cursor-crosshair touch-none",
              "aria-label": "Signature pad",
            }}
            onEnd={() => onChange?.()}
          />
        </div>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Sign here using your mouse or finger</span>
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
