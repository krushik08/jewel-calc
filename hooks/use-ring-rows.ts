"use client";

import { useMemo } from "react";

import { STONE_CATEGORIES } from "@/lib/constants";
import { calcCost, calcPrice } from "@/lib/pricing";
import { usePricingStore } from "@/store/pricing-store";
import type { RingRow, StoneCategory } from "@/types/pricing";

/** Rings joined with their live cost + price at the current rates and params, optionally filtered by stone category. */
export function useRingRows(category: StoneCategory = "lgd"): RingRow[] {
  const rings = usePricingStore((s) => s.rings);
  const rates = usePricingStore((s) => s.rates);
  const params = usePricingStore((s) => s.params);
  const shipping = usePricingStore((s) => s.shippingByCategory[category]);

  return useMemo(() => {
    const allowed = new Set(STONE_CATEGORIES[category].stones);
    return rings
      .filter((ring) => allowed.has(ring.stoneType))
      .map((ring) => {
        const cost = calcCost(ring, rates);
        return { ring, cost, price: calcPrice(cost.total, params, shipping) };
      });
  }, [rings, rates, params, shipping, category]);
}
