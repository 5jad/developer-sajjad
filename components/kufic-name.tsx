import type { CSSProperties } from "react";

/**
 * "سجاد" in square Kufic on a 17 x 9 grid: one unit of stroke, one unit of gap.
 * Strokes are listed in writing order, right to left.
 */
const STROKES = [
  { d: "M16.5 4.5V6.5H5.5V0.5", at: 0.15, dur: 1.1 }, // baseline of س ج, then ا
  { d: "M14.5 6.3V4.5", at: 0.4, dur: 0.25 }, // teeth of س
  { d: "M12.5 6.3V4.5", at: 0.5, dur: 0.25 },
  { d: "M10.5 6.3V4.5H7.5", at: 0.65, dur: 0.4 }, // ج
  { d: "M0.5 4.5H3.5V6.5H0.5", at: 1.2, dur: 0.45 }, // د
  { d: "M8.5 8.499V8.5", at: 1.65, dur: 0.2 }, // dot of ج
];

export function KuficName({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 17 9" className={className} aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth={1} strokeLinecap="square" strokeLinejoin="miter" shapeRendering="crispEdges">
      {STROKES.map(({ d, at, dur }) => (
        <path key={d} d={d} pathLength={1} className="kufic-stroke"
          style={{ "--at": `${at}s`, "--dur": `${dur}s` } as CSSProperties} />
      ))}
    </svg>
  );
}
