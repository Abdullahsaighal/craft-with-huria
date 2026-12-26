"use client";

import { useEffect, useRef } from "react";
import { Sparkles } from "lucide-react";

export function SiteAmbient() {
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const glow = glowRef.current;
    if (!glow) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let targetX = 0;
    let targetY = 0;

    const apply = () => {
      frame = 0;
      glow.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%)`;
    };

    const onMove = (event: PointerEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;
      glow.style.opacity = "1";
      if (!frame) frame = window.requestAnimationFrame(apply);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div className="absolute -inset-[10%] bg-aurora" />
      <div className="absolute inset-0 bg-dots-drift opacity-30 [mask-image:radial-gradient(ellipse_at_center,black,transparent_78%)]" />

      <div className="absolute -left-24 -top-24 h-96 w-96 animate-blob rounded-full bg-brand-soft/80 blur-3xl" />
      <div className="absolute -right-32 top-[28%] h-[28rem] w-[28rem] animate-blob-slow rounded-full bg-accent-soft/80 blur-3xl" />
      <div className="absolute -bottom-32 left-[18%] h-[26rem] w-[26rem] animate-blob rounded-full bg-brand-soft/70 blur-3xl [animation-delay:-7s]" />
      <div className="absolute right-[22%] top-[58%] hidden h-72 w-72 animate-blob-slow rounded-full bg-accent-soft/60 blur-3xl lg:block" />

      <Sparkles className="absolute left-[8%] top-[18%] h-4 w-4 animate-twinkle text-accent/60" />
      <Sparkles
        className="absolute right-[9%] top-[36%] h-3.5 w-3.5 animate-twinkle text-brand/45"
        style={{ animationDelay: "1.4s" }}
      />
      <Sparkles
        className="absolute left-[14%] top-[68%] hidden h-4 w-4 animate-twinkle text-accent/50 sm:block"
        style={{ animationDelay: "2.1s" }}
      />
      <Sparkles
        className="absolute bottom-[12%] right-[16%] h-3.5 w-3.5 animate-twinkle text-brand/40"
        style={{ animationDelay: "0.8s" }}
      />
      <Sparkles
        className="absolute right-[28%] top-[9%] hidden h-3 w-3 animate-twinkle text-accent/50 lg:block"
        style={{ animationDelay: "2.8s" }}
      />
      <span
        className="absolute left-[42%] top-[24%] hidden h-1.5 w-1.5 animate-twinkle rounded-full bg-accent/50 lg:block"
        style={{ animationDelay: "1.9s" }}
      />
      <span
        className="absolute bottom-[26%] left-[6%] hidden h-1.5 w-1.5 animate-twinkle rounded-full bg-brand/30 sm:block"
        style={{ animationDelay: "0.4s" }}
      />

      <div
        ref={glowRef}
        className="absolute left-0 top-0 hidden h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(circle,rgb(217_142_43/0.18),transparent_65%)] opacity-0 transition-opacity duration-700 will-change-transform lg:block"
      />

      <div className="absolute inset-0 bg-grain opacity-[0.035]" />
    </div>
  );
}
