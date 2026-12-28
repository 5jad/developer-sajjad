"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = {
  stops: { name: string; role: string }[];
  labels: { send: string; sending: string; delivered: string };
};

const STEP_MS = 650;

/** The stack as an ordered path. Sending a request lights each stop in turn. */
export function RequestRoute({ stops, labels }: Props) {
  // -1: not sent. 0..n-1: at that stop. n: delivered.
  const [at, setAt] = useState(-1);
  const travelling = at >= 0 && at < stops.length;

  useEffect(() => {
    if (!travelling) return;
    const timer = setTimeout(() => setAt(at + 1), STEP_MS);
    return () => clearTimeout(timer);
  }, [at, travelling]);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Button onClick={() => setAt(0)} disabled={travelling}>
          {labels.send}
        </Button>
        <p role="status" className="text-muted-foreground">
          {travelling ? labels.sending : at === stops.length ? labels.delivered : ""}
        </p>
      </div>

      <ol className="mt-12">
        {stops.map((stop, i) => {
          const reached = at >= i;
          const last = i === stops.length - 1;
          return (
            <li key={stop.name} className={cn("relative ps-10 sm:ps-14", !last && "pb-10")}>
              {!last && (
                <span aria-hidden className="absolute start-[7px] top-4 h-full w-0.5 bg-border">
                  <span className={cn(
                    "block h-full origin-top bg-lapis transition-transform ease-linear",
                    at > i ? "scale-y-100 duration-500" : "scale-y-0 duration-0",
                  )} />
                </span>
              )}
              <span aria-hidden className={cn(
                "absolute start-0 top-2 size-4 border-2 transition-colors duration-300",
                at === i ? "border-lapis bg-gold" : reached ? "border-lapis bg-lapis" : "border-slate bg-background",
              )} />
              <div className="grid gap-x-10 gap-y-1 md:grid-cols-[15rem_1fr]">
                <h3 className="text-start text-lg leading-8"><bdi dir="ltr">{stop.name}</bdi></h3>
                <p className="max-w-[58ch] text-muted-foreground">{stop.role}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
