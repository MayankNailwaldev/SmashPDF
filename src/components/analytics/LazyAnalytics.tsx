"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const Analytics = dynamic(
  () => import("@vercel/analytics/next").then((module) => module.Analytics),
  { ssr: false },
);

export default function LazyAnalytics() {
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const loadAnalytics = () => setShouldLoad(true);
    if (document.readyState === "complete") {
      loadAnalytics();
      return;
    }

    window.addEventListener("load", loadAnalytics, { once: true });
    return () => window.removeEventListener("load", loadAnalytics);
  }, []);

  return shouldLoad ? <Analytics /> : null;
}
