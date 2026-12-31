import * as React from "react";

interface RevealProps extends React.HTMLAttributes<HTMLElement> {
  as?: "div" | "li" | "section" | "article";
  /** Kept so callers need no change; sections now appear at once, without a scroll animation. */
  delay?: number;
}

/** Plain section wrapper. It used to animate on scroll, which cost a script and extra paints on every page. */
export function Reveal({ as: Tag = "div", className, id, children }: RevealProps) {
  return <Tag className={className} id={id}>{children}</Tag>;
}
