"use client";

import { useEffect, useRef } from "react";

import type { SystemScene } from "@/lib/system-scene";

/** Sticky 3D backdrop. The captions scroll over it as ordinary page content. */
export function SystemStage({ rtl }: { rtl: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const track = canvas?.closest<HTMLElement>("[data-stage]");
    if (!canvas || !track) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let scene: SystemScene | undefined;
    let cancelled = false;

    const onScroll = () => {
      const steps = track.querySelectorAll("[data-step]").length - 1;
      const stage = canvas.getBoundingClientRect();
      const range = track.offsetHeight - stage.height;
      const passed = Math.min(Math.max((stage.top - track.getBoundingClientRect().top) / range, 0), 1);
      scene?.setProgress(passed * steps);
    };
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType === "mouse") scene?.setPointer((event.clientX / innerWidth) * 2 - 1, ((event.clientY - 64) / (innerHeight - 64)) * 2 - 1);
    };

    import("@/lib/system-scene")
      .then(({ createSystemScene }) => {
        if (cancelled) return;
        scene = createSystemScene(canvas, { rtl, still });
        onScroll();
        addEventListener("scroll", onScroll, { passive: true });
        track.addEventListener("pointermove", onPointer);
      })
      .catch(() => {
        // Without WebGL the text and gradient still carry the section.
      });

    return () => {
      cancelled = true;
      removeEventListener("scroll", onScroll);
      track.removeEventListener("pointermove", onPointer);
      scene?.dispose();
    };
  }, [rtl]);

  return (
    <div aria-hidden className="stage-sky sticky top-16 h-[calc(100svh-4rem)] overflow-hidden">
      <canvas ref={canvasRef} className="size-full opacity-0" />
      <div className="stage-scrim absolute inset-0" />
    </div>
  );
}
