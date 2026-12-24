"use client";

import { useEffect } from "react";

export default function DeferredThirdPartyScripts() {
  useEffect(() => {
    let started = false;

    const loadScript = (id: string, src: string) => {
      if (document.getElementById(id)) return;
      const script = document.createElement("script");
      script.id = id;
      script.src = src;
      script.async = true;
      script.crossOrigin = "anonymous";
      document.head.appendChild(script);
    };

    const start = () => {
      if (started) return;
      started = true;

      if ("serviceWorker" in navigator) {
        window.addEventListener("load", () => {
          navigator.serviceWorker.register("/sw.js").catch(() => undefined);
        }, { once: true });
      }

      const monetag = document.createElement("script");
      monetag.dataset.zone = "12530748";
      monetag.src = "https://nap5k.com/tag.min.js";
      document.head.appendChild(monetag);

      loadScript(
        "adsense",
        "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2001698435954114",
      );

      const analyticsWindow = window as typeof window & {
        dataLayer?: unknown[];
        gtag?: (...args: unknown[]) => void;
      };
      analyticsWindow.dataLayer = analyticsWindow.dataLayer || [];
      analyticsWindow.gtag = analyticsWindow.gtag || ((...args: unknown[]) => {
        analyticsWindow.dataLayer?.push(args);
      });
      analyticsWindow.gtag("js", new Date());
      analyticsWindow.gtag("config", "G-N04QTBQ25S");
      loadScript("google-analytics", "https://www.googletagmanager.com/gtag/js?id=G-N04QTBQ25S");
    };

    const timer = window.setTimeout(start, 12000);
    const onInteraction = () => {
      window.clearTimeout(timer);
      start();
    };
    window.addEventListener("pointerdown", onInteraction, { once: true, passive: true });
    window.addEventListener("keydown", onInteraction, { once: true });

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointerdown", onInteraction);
      window.removeEventListener("keydown", onInteraction);
    };
  }, []);

  return null;
}
