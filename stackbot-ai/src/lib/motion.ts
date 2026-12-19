export const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export const REVEAL_VIEWPORT = { once: true, amount: 0.15 } as const;

/**
 * Minimal motion spec: 8px translateY + opacity fade, 400ms, ease-out, once only.
 */
export const sectionReveal = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: EASE_OUT },
  },
};
