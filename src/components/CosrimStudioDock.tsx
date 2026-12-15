"use client";

import { useEffect } from "react";

const STUDIO_URL = "https://studio.cosrim.com";

export function CosrimStudioDock() {
  useEffect(() => {
    const isDev =
      process.env.NODE_ENV === "development" ||
      process.env.NEXT_PUBLIC_COSRIM_DOCK === "true";
    let isFramed = false;
    try {
      isFramed = window.self !== window.top;
    } catch {
      isFramed = true; // cross-origin parent frame (Cosrim Studio)
    }
    if (!isDev && !isFramed) {
      return;
    }

    const projectKey = process.env.NEXT_PUBLIC_COSRIM_KEY ?? "";
    if (!projectKey) {
      return;
    }

    if (
      document.querySelector(
        'script[data-cosrim-studio-dock="true"], script[data-cosrim-sdk="true"], script[src*="/sdk/dock.js"]',
      )
    ) {
      return;
    }

    const script = document.createElement("script");
    script.src = `${STUDIO_URL}/sdk/dock.js`;
    script.async = true;
    script.dataset.cosrimStudioDock = "true";
    script.dataset.cosrimSdk = "true";
    script.setAttribute("data-key", projectKey);
    script.setAttribute("data-studio", STUDIO_URL);
    document.head.appendChild(script);
  }, []);

  return null;
}
