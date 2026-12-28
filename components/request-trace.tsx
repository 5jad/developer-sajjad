"use client";

import { RotateCw } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import type { Content } from "@/lib/content";

const ARRIVAL = [0.3, 1.1, 1.6, 2.3];

/** The real request path as descending steps: the deeper the layer, the lower it sits. */
export function RequestTrace({ t }: { t: Content["trace"] }) {
  const [run, setRun] = useState(0);

  return (
    <section aria-labelledby="trace-title" className="mt-16 md:mt-20">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h2 id="trace-title" className="text-xl">{t.title}</h2>
        <Button variant="outline" onClick={() => setRun(run + 1)} className="motion-reduce:hidden">
          <RotateCw aria-hidden />
          {t.replay}
        </Button>
      </div>
      <div key={run} className="relative">
        <svg aria-hidden viewBox="0 0 1000 240" preserveAspectRatio="none" className="absolute inset-x-0 top-2 hidden h-60 w-full md:block rtl:-scale-x-100">
          <Path d="M0 0H250V60H500V120H750V180" />
        </svg>
        <svg aria-hidden viewBox="0 0 10 100" preserveAspectRatio="none" className="absolute start-0 top-3 h-[calc(100%-5rem)] w-4 md:hidden">
          <Path d="M5 0V100" />
        </svg>
        <ol className="relative grid gap-8 md:grid-cols-4 md:gap-0">
          {t.nodes.map((node, i) => (
            <li key={node.name} style={{ "--step": `${i * 3.75}rem` } as React.CSSProperties} className="ps-9 md:ps-0 md:pe-6 md:pt-(--step)">
              <span aria-hidden className="trace-node absolute start-0 mt-1 size-4 md:static md:mt-0 md:block" style={{ animationDelay: `${ARRIVAL[i]}s` }} />
              <h3 className="text-lg md:mt-4"><bdi lang="en">{node.name}</bdi></h3>
              <p className="text-muted-foreground">{node.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Path({ d }: { d: string }) {
  return (
    <g fill="none" strokeWidth="2">
      <path d={d} stroke="var(--input)" vectorEffect="non-scaling-stroke" />
      <path d={d} pathLength={1} className="trace-packet" stroke="var(--brass)" strokeWidth="6" />
    </g>
  );
}
