"use client";

import { V2OwnerPanel } from "@/components/jewel-calc/v2/owner/v2-owner-panel";
import { V2AddPanel } from "@/components/jewel-calc/v2/rings/v2-add-panel";
import { usePricingStore } from "@/store/pricing-store";
import type { StoneCategory } from "@/types/pricing";

export function JewelCalcV2App({ category }: { category: StoneCategory }) {
  const isOwner = usePricingStore((s) => s.isOwner);

  return (
    <main className="flex flex-1 flex-col gap-8">
      {isOwner && <V2OwnerPanel category={category} />}

      <section className="print:hidden">
        <V2AddPanel category={category} />
      </section>
    </main>
  );
}
