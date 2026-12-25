"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { siteConfig } from "@/config/site";

const WORDS = siteConfig.name.split(" ");

export function IntroSplash() {
  const reduce = useReducedMotion();
  const [dismissed, setDismissed] = useState(false);
  const visible = !reduce && !dismissed;

  useEffect(() => {
    if (!visible) return;

    const timer = window.setTimeout(() => setDismissed(true), 2100);
    return () => window.clearTimeout(timer);
  }, [visible]);

  useEffect(() => {
    if (!visible) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [visible]);

  let letterIndex = 0;

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          key="intro-splash"
          role="status"
          aria-label={`Opening ${siteConfig.name}`}
          onClick={() => setDismissed(true)}
          className="fixed inset-0 z-[200] flex cursor-pointer flex-col items-center justify-center overflow-hidden bg-brand-dark px-6 text-center"
          initial={{ opacity: 1 }}
          exit={{
            y: "-100%",
            transition: { duration: 0.65, ease: [0.76, 0, 0.24, 1] },
          }}
        >
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute -top-32 left-1/2 h-[30rem] w-[30rem] -translate-x-1/2 rounded-full bg-brand-light/45 blur-3xl"
            animate={{ opacity: [0.45, 0.85, 0.45], scale: [1, 1.08, 1] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-36 -right-24 h-96 w-96 rounded-full bg-accent/20 blur-3xl"
            animate={{ opacity: [0.3, 0.6, 0.3], scale: [1, 1.12, 1] }}
            transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
          />

          <div className="relative flex items-center justify-center">
            {[0, 0.4].map((delay) => (
              <motion.span
                key={delay}
                aria-hidden="true"
                className="absolute h-28 w-28 rounded-full border border-sand/25 sm:h-32 sm:w-32"
                initial={{ scale: 0.75, opacity: 0 }}
                animate={{ scale: [0.8, 1.9], opacity: [0.55, 0] }}
                transition={{
                  duration: 1.6,
                  delay: 0.15 + delay,
                  repeat: Infinity,
                  ease: "easeOut",
                }}
              />
            ))}
            <motion.div
              initial={{ scale: 0.45, opacity: 0, rotate: -14 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{
                type: "spring",
                stiffness: 170,
                damping: 15,
                mass: 0.9,
                delay: 0.05,
              }}
              className="relative h-24 w-24 overflow-hidden rounded-full shadow-[0_18px_50px_-12px_rgba(0,0,0,0.55)] ring-4 ring-white/15 sm:h-28 sm:w-28"
            >
              <Image
                src="/logo.png"
                alt=""
                fill
                loading="eager"
                sizes="112px"
                className="object-cover"
              />
            </motion.div>
          </div>

          <h1
            aria-label={siteConfig.name}
            className="mt-8 max-w-xl font-display text-2xl font-semibold leading-tight tracking-tight sm:text-3xl"
          >
            {WORDS.map((word, wordIdx) => (
              <span key={word} className="inline-block whitespace-nowrap">
                {Array.from(word).map((char) => {
                  const index = letterIndex++;
                  return (
                    <motion.span
                      key={`${char}-${index}`}
                      aria-hidden="true"
                      className={`inline-block ${
                        word === "Huria" ? "text-white" : "text-sand/80"
                      }`}
                      initial={{ opacity: 0, y: 18, filter: "blur(6px)" }}
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      transition={{
                        duration: 0.45,
                        delay: 0.35 + index * 0.035,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      {char}
                    </motion.span>
                  );
                })}
                {wordIdx < WORDS.length - 1 ? (
                  <span aria-hidden="true" className="inline-block w-[0.32em]" />
                ) : null}
              </span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.5,
              delay: 0.85,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="mt-3 max-w-xs text-[10px] font-medium uppercase tracking-[0.28em] text-sand/65 sm:max-w-none sm:text-[11px]"
          >
            {siteConfig.tagline}
          </motion.p>

          <motion.div
            aria-hidden="true"
            className="mt-8 h-0.5 w-40 overflow-hidden rounded-full bg-white/15"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
          >
            <motion.div
              className="h-full w-full origin-left rounded-full bg-accent"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 1.5, delay: 0.45, ease: "easeInOut" }}
            />
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
