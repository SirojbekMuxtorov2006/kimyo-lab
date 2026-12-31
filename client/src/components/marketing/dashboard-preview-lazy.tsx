"use client";

import * as React from "react";
import dynamic from "next/dynamic";

const Preview = dynamic(() => import("./student-dashboard-preview").then((m) => m.StudentDashboardPreview), { ssr: false });

/** Loads the panel preview, with its chart library, only when the visitor scrolls near it. */
export function DashboardPreviewLazy() {
  const ref = React.useRef<HTMLDivElement>(null);
  const [near, setNear] = React.useState(false);
  React.useEffect(() => {
    const seen = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: "300px" });
    seen.observe(ref.current!);
    return () => seen.disconnect();
  }, []);
  return (
    <div ref={ref} className="min-h-[900px]">
      {near ? <Preview /> : null}
    </div>
  );
}
