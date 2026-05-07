import { SVGProps } from "react";

// Stylized 770 Eastern Parkway facade — three triangular gables on a base.
export const SevenSeventyIcon = ({ className, ...props }: SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.5}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    {...props}
  >
    {/* three gables */}
    <path d="M4 30 L14 16 L24 30" />
    <path d="M22 30 L32 14 L42 30" />
    <path d="M40 30 L50 16 L60 30" />
    {/* facade base */}
    <path d="M4 30 H60 V52 H4 Z" />
    {/* central door */}
    <path d="M28 52 V40 H36 V52" />
    {/* small windows */}
    <path d="M10 38 H18" />
    <path d="M46 38 H54" />
    {/* ground line */}
    <path d="M2 56 H62" />
  </svg>
);
