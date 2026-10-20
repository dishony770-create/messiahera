// Hand-drawn style line illustrations for the Seven Noahide Laws (index 0-6).
const paths: JSX.Element[] = [
  // 1 Belief – rising sun with rays
  <g key="1"><path d="M10 44h44" /><path d="M18 44a14 14 0 0 1 28 0" /><path d="M32 22v-8M20 27l-5-5M44 27l5-5M13 37H6M51 37h7" /></g>,
  // 2 Honor G-d – crown with halo
  <g key="2"><path d="M14 46h36" /><path d="M16 46l-3-20 10 9 9-15 9 15 10-9-3 20" /><circle cx="32" cy="12" r="3" /></g>,
  // 3 Sanctity of life – candle flame with sheltering hands
  <g key="3"><path d="M28 50V32h8v18" /><path d="M32 28c-4-4-3-8 0-13 3 5 4 9 0 13z" /><path d="M14 50c0-10 4-16 10-18M50 50c0-10-4-16-10-18" /><path d="M10 54h44" /></g>,
  // 4 No theft – balance of honesty
  <g key="4"><path d="M32 12v38M22 50h20M14 18h36" /><path d="M14 18l-6 14h12zM50 18l-6 14h12z" /><path d="M8 32a6 3 0 0 0 12 0M44 32a6 3 0 0 0 12 0" /></g>,
  // 5 Family – house with two rings
  <g key="5"><path d="M10 30L32 12l22 18" /><path d="M16 26v26h32V26" /><circle cx="28" cy="40" r="5" /><circle cx="36" cy="40" r="5" /></g>,
  // 6 Animals – dove with olive branch
  <g key="6"><path d="M12 36c8 0 14-4 18-12 4 6 10 8 18 6-4 10-14 16-26 14z" /><path d="M30 24c2-6 8-10 14-10-2 6-6 10-14 10z" /><path d="M48 30l8-2-5 5" /><path d="M22 44l-6 8M28 44l-2 9" /></g>,
  // 7 Justice – courthouse pillars
  <g key="7"><path d="M10 22L32 10l22 12H10z" /><path d="M16 26v20M26 26v20M38 26v20M48 26v20" /><path d="M10 50h44M8 54h48" /></g>,
];

export const LawLineIcon = ({ index, className = "" }: { index: number; className?: string }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden
  >
    {paths[index]}
  </svg>
);
