"use client";

import type { ReactNode } from "react";
import { LazyMotion, MotionConfig, domAnimation } from "motion/react";

/**
 * App-wide Motion configuration.
 *
 * - `LazyMotion` + `domAnimation` keeps the animation bundle small (only the
 *   `m` component is used, never the full `motion` component).
 * - `reducedMotion="user"` disables transform animations for visitors with
 *   the OS-level "reduce motion" preference; opacity fades remain.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
