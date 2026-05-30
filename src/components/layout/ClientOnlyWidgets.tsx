"use client";

import React from "react";
import dynamic from "next/dynamic";

const PwaInstallBanner = dynamic(
  () => import("@/components/shared/PwaInstallBanner").then((mod) => mod.PwaInstallBanner),
  { ssr: false }
);

const AiChatbot = dynamic(
  () => import("@/components/dashboard/AiChatbot").then((mod) => mod.AiChatbot),
  { ssr: false }
);

export function ClientOnlyWidgets() {
  return (
    <>
      <PwaInstallBanner />
      <AiChatbot />
    </>
  );
}

export default ClientOnlyWidgets;
