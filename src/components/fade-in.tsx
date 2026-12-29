import type {ReactNode} from "react";

// Keep the shared layout wrapper, but render readable, focusable content immediately.
// Older callers can still pass delayMs without changing the layout.
export function FadeIn({ children, className }: { children: ReactNode; className?: string; delayMs?: number }) {
  return <div className={className}>{children}</div>;
}
