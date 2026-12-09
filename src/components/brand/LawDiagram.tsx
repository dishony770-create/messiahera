import { useId } from "react";
import { getLawProgress } from "@/lib/seven-laws-progress";

type Props = {
  completed: boolean[];
  labels: string[];
  label: string;
  ofSeven: string;
  onSelect: (index: number) => void;
};

/** A navigational diagram, with native buttons for keyboard and touch access. */
export function LawDiagram({ completed, labels, label, ofSeven, onSelect }: Props) {
  const gradient = useId().replace(/:/g, "");
  const { count, next, percent } = getLawProgress(completed);
  const points = completed.map((_, i) => {
    const angle = -Math.PI / 2 + i * Math.PI * 2 / 7;
    return [210 + 152 * Math.cos(angle), 210 + 152 * Math.sin(angle)];
  });
  return (
    <div role="group" aria-label={label} className="relative mx-auto aspect-square w-full max-w-[340px] lg:max-w-[420px]" dir="ltr">
      <svg viewBox="0 0 420 420" aria-hidden="true" className="h-full w-full">
        <defs><linearGradient id={gradient}><stop stopColor="hsl(var(--sky))"/><stop offset="1" stopColor="hsl(var(--primary))"/></linearGradient></defs>
        <circle cx="210" cy="210" r="194" fill="none" stroke="hsl(var(--sky))" strokeOpacity=".3" strokeDasharray="2 6"/>
        <polygon points={points.map(p => p.join(",")).join(" ")} fill="hsl(var(--sky) / .04)" stroke="hsl(var(--sky))" strokeOpacity=".55"/>
        <polygon points={[0, 3, 6, 2, 5, 1, 4].map(i => points[i].join(",")).join(" ")} fill="none" stroke="hsl(var(--primary))" strokeOpacity=".16"/>
        {points.map(([x, y], i) => <line key={i} x1="210" y1="210" x2={x} y2={y} stroke="hsl(var(--primary))" strokeOpacity=".12"/>)}
        <circle cx="210" cy="210" r="66" fill="hsl(var(--card))" stroke="hsl(var(--border))" strokeWidth="7"/>
        <circle cx="210" cy="210" r="66" fill="none" stroke={`url(#${gradient})`} strokeWidth="7" pathLength="100" strokeDasharray={`${percent} 100`} strokeLinecap="round" transform="rotate(-90 210 210)"/>
        <text x="210" y="215" textAnchor="middle" className="fill-foreground font-serif" fontSize="40">{count}</text>
        <text x="210" y="243" textAnchor="middle" className="fill-muted-foreground font-sans" fontSize="14">{ofSeven}</text>
      </svg>
      {points.map(([x, y], i) => (
        <button key={i} type="button" aria-label={labels[i]} onClick={() => onSelect(i)}
          className={`absolute grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 font-serif text-xl font-semibold shadow-card transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-offset-2 ${completed[i] ? "border-transparent bg-brand text-primary-foreground" : i === next ? "border-accent bg-accent text-accent-foreground motion-safe:animate-pulse" : "border-primary/40 bg-card text-primary"}`}
          style={{ left: `${x / 420 * 100}%`, top: `${y / 420 * 100}%` }}>
          <span aria-hidden="true">{completed[i] ? "✓" : i + 1}</span>
        </button>
      ))}
    </div>
  );
}