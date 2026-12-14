"use client";

import { RotateCcw, Truck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { DEFAULT_SHIPPING, SHIPPING_LIMITS, STONE_CATEGORIES } from "@/lib/constants";
import { usePricingStore } from "@/store/pricing-store";
import type { StoneCategory } from "@/types/pricing";

export function V2ShippingControl({ category }: { category: StoneCategory }) {
  const shipping = usePricingStore((s) => s.shippingByCategory[category]);
  const setShipping = usePricingStore((s) => s.setShipping);

  const defaultShipping = DEFAULT_SHIPPING[category];
  const categoryShort = STONE_CATEGORIES[category].short;

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
      <div className="flex items-center gap-3 rounded-lg border-2 border-dashed border-primary/40 bg-accent/60 px-4 py-2.5 shrink-0">
        <Truck className="size-5 text-primary" />
        <div>
          <p className="text-[10px] tracking-wider text-muted-foreground uppercase">
            Shipping ({categoryShort})
          </p>
          <p className="tabular text-3xl leading-none font-extrabold text-primary">${shipping}</p>
          <p className="text-[10px] text-muted-foreground">Default ${defaultShipping} · Added to price</p>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-center gap-2 rounded-lg border bg-card px-4 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] tracking-wider text-muted-foreground uppercase">
            Shipping slider
          </span>
          {shipping !== defaultShipping && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShipping(category, defaultShipping)}
              className="h-6 gap-1 px-2 text-[11px] text-muted-foreground hover:text-foreground"
            >
              <RotateCcw className="size-3" /> Reset (${defaultShipping})
            </Button>
          )}
        </div>
        <Slider
          value={[shipping]}
          min={SHIPPING_LIMITS.min}
          max={SHIPPING_LIMITS.max}
          step={SHIPPING_LIMITS.step}
          onValueChange={([v]) => setShipping(category, v)}
          aria-label="Shipping cost"
        />
        <div className="flex justify-between text-[10px] text-muted-foreground">
          <span>${SHIPPING_LIMITS.min}</span>
          <span>${SHIPPING_LIMITS.max}</span>
        </div>
      </div>
    </div>
  );
}
