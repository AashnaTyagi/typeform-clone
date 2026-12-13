"use client";

import React, { useEffect, useRef, useState } from "react";

/* Scroll-into-view entrance copied from the reference site's Webflow
   interaction "5050 Media - Scroll Into View": the block starts 3rem low and
   transparent; once any part of it enters the viewport it waits 250ms, then
   rises over 800ms (outQuart) while fading in over 400ms (ease). Plays once.
   Timings live in globals.css (.tf-reveal). */
export function ScrollReveal({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}): React.ReactElement {
  const ref = useRef<HTMLDivElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold: 0 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`tf-reveal ${shown ? "is-shown" : ""} ${className}`}>
      {children}
    </div>
  );
}
