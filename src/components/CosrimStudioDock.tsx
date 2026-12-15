"use client";

import { useEffect } from "react";

const STUDIO_URL = "https://studio.cosrim.com";

export function CosrimStudioDock() {
  useEffect(() => {
    const allowProd = process.env.NEXT_PUBLIC_COSRIM_DOCK === "true";
    if (process.env.NODE_ENV === "production" && !allowProd) {
      return;
    }

    const projectKey = process.env.NEXT_PUBLIC_COSRIM_KEY ?? "";
    if (!projectKey) {
      return;
    }

    if (document.querySelector('script[data-cosrim-sdk="true"]')) {
      return;
    }

    const script = document.createElement("script");
    script.src = `${STUDIO_URL}/sdk/dock.js`;
    script.defer = true;
    script.dataset.cosrimSdk = "true";
    script.setAttribute("data-key", projectKey);
    script.setAttribute("data-studio", STUDIO_URL);
    document.head.appendChild(script);
  }, []);

  return null;
}
