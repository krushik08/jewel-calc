"use client";

import { ShieldCheck } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { RateEditor } from "@/components/jewel-calc/owner/rate-editor";
import { PARAM_LIMITS, SHIPPING_LIMITS, STONE_CATEGORIES } from "@/lib/constants";
import { calcPrice, getMultipliers } from "@/lib/pricing";
import { usePricingStore } from "@/store/pricing-store";
import type { StoneCategory } from "@/types/pricing";

export function V2OwnerPanel({ category }: { category: StoneCategory }) {
  const params = usePricingStore((s) => s.params);
  const setParam = usePricingStore((s) => s.setParam);
  const shipping = usePricingStore((s) => s.shippingByCategory[category]);
  const setShipping = usePricingStore((s) => s.setShipping);
  const mult = getMultipliers(params);
  const sample100 = calcPrice(100, params, shipping);

  return (
    <Card className="border-primary/30 bg-gradient-to-b from-accent/30 via-card to-card shadow-lg shadow-primary/5 print:hidden">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
            <ShieldCheck className="size-5" />
          </div>
          <div>
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              Owner Pricing & Margin Control
              <Badge variant="outline" className="border-primary/40 bg-primary/10 text-primary text-[10px]">
                Confidential
              </Badge>
            </CardTitle>
            <CardDescription className="text-xs">
              Real-time formula multipliers and live wholesale raw material rates
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Sliders Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Target Profit */}
          <div className="rounded-xl border bg-card p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Target Profit on Cost
              </span>
              <span className="font-mono text-2xl font-extrabold text-primary">
                {params.targetProfit}%
              </span>
            </div>
            <Slider
              value={[params.targetProfit]}
              min={PARAM_LIMITS.targetProfit.min}
              max={PARAM_LIMITS.targetProfit.max}
              step={PARAM_LIMITS.targetProfit.step}
              onValueChange={([v]) => setParam("targetProfit", v)}
              aria-label="Target profit on cost"
            />
            <div className="flex justify-between text-[10px] text-muted-foreground">
              <span>{PARAM_LIMITS.targetProfit.min}% Min</span>
              <span>{PARAM_LIMITS.targetProfit.max}% Max</span>
            </div>
          </div>

          {/* Marketplace Commission */}
          <div className="rounded-xl border bg-card p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Marketplace Fee
              </span>
              <span className="font-mono text-2xl font-extrabold text-fee">
                {params.marketplaceFee}%
              </span>
            </div>
            <Slider
              value={[params.marketplaceFee]}
              min={PARAM_LIMITS.marketplaceFee.min}
              max={PARAM_LIMITS.marketplaceFee.max}
              step={PARAM_LIMITS.marketplaceFee.step}
              onValueChange={([v]) => setParam("marketplaceFee", v)}
              aria-label="Marketplace fee"
            />
            <div className="flex justify-between text-[10px] text-muted-foreground">
              <span>{PARAM_LIMITS.marketplaceFee.min}% Min</span>
              <span>{PARAM_LIMITS.marketplaceFee.max}% Max</span>
            </div>
          </div>

          {/* Customer Discount */}
          <div className="rounded-xl border bg-card p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Customer Discount
              </span>
              <span className="font-mono text-2xl font-extrabold text-primary">
                {params.discount}%
              </span>
            </div>
            <Slider
              value={[params.discount]}
              min={PARAM_LIMITS.discount.min}
              max={PARAM_LIMITS.discount.max}
              step={PARAM_LIMITS.discount.step}
              onValueChange={([v]) => setParam("discount", v)}
              aria-label="Customer discount"
            />
            <div className="flex justify-between text-[10px] text-muted-foreground">
              <span>{PARAM_LIMITS.discount.min}% Min</span>
              <span>{PARAM_LIMITS.discount.max}% Max</span>
            </div>
          </div>

          {/* Shipping */}
          <div className="rounded-xl border bg-card p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Shipping ({STONE_CATEGORIES[category].short})
              </span>
              <span className="font-mono text-2xl font-extrabold text-primary">
                ${shipping}
              </span>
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
              <span>${SHIPPING_LIMITS.min} Min</span>
              <span>${SHIPPING_LIMITS.max} Max</span>
            </div>
          </div>
        </div>

        {/* Live Multipliers & Pricing Formula Breakdown */}
        <div className="grid gap-3 sm:grid-cols-3 rounded-xl bg-accent/40 border border-primary/20 p-4 text-center">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Sell Price Multiplier
            </p>
            <p className="tabular mt-1 text-2xl font-black text-foreground">
              {mult.sell.toFixed(3)}×
            </p>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Sell = (Cost × {(1 + params.targetProfit / 100).toFixed(2)} + ${shipping}) ÷{" "}
              {(1 - params.marketplaceFee / 100).toFixed(2)}
            </p>
          </div>

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              MRP Listed Multiplier
            </p>
            <p className="tabular mt-1 text-2xl font-black text-primary">
              {mult.mrp.toFixed(3)}×
            </p>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              MRP = Sell ÷ {(1 - params.discount / 100).toFixed(2)}
            </p>
          </div>

          <div className="text-left flex flex-col justify-center sm:border-l sm:pl-4">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Effective Net Margin
            </p>
            <p className="text-xs text-foreground mt-1 leading-relaxed">
              For every <strong>$100</strong> product cost + <strong>${shipping}</strong> shipping,
              list at <strong className="text-primary">${sample100.mrp.toFixed(0)}</strong>, sell
              at <strong>${sample100.sell.toFixed(0)}</strong>, and keep{" "}
              <strong className="text-success">${sample100.profit.toFixed(0)}</strong> net profit.
            </p>
          </div>
        </div>

        <Separator />

        {/* Rate Editor */}
        <RateEditor category={category} />
      </CardContent>
    </Card>
  );
}
