"use client";

import { useEffect } from "react";

import { AppFooter } from "@/components/jewel-calc/layout/app-footer";
import { AppHeader } from "@/components/jewel-calc/layout/app-header";
import { JewelCalcV2App } from "@/components/jewel-calc/v2/jewel-calc-v2-app";
import { useHydratedStore } from "@/hooks/use-hydrated-store";
import type { StoneCategory } from "@/types/pricing";

export function JewelCalcApp({ category = "lgd" }: { category?: StoneCategory }) {
  const hydrated = useHydratedStore();

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-version", "v2");
      document.body.setAttribute("data-version", "v2");
    }
  }, []);

  return (
    <div
      data-version="v2"
      className="mx-auto flex min-h-dvh max-w-7xl flex-col gap-8 px-4 pt-6 sm:px-6 sm:pt-8 lg:px-8"
    >
      <AppHeader category={category} />

      {!hydrated ? <LoadingState /> : <JewelCalcV2App key={category} category={category} />}

      <AppFooter />
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex-1 space-y-4" aria-busy="true" aria-label="Loading">
      {[180, 90, 240].map((h) => (
        <div key={h} className="animate-pulse rounded-xl bg-secondary" style={{ height: h }} />
      ))}
    </div>
  );
}
