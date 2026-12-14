"use client";

import { useId, useMemo, useState } from "react";
import {
  Check,
  Layers,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CopyButton } from "@/components/jewel-calc/copy-button";
import {
  CENTER_SIZES,
  getCategoryStoneTypes,
  METAL_LABEL,
  METAL_WEIGHT_FACTOR,
  METALS,
  STONE_CATEGORIES,
  STONE_META,
} from "@/lib/constants";
import { formatUSD, toNonNegative, toPlainAmount } from "@/lib/format";
import { calcCost, calcPrice, convertMetalWeight, steppedWeights } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { usePricingStore } from "@/store/pricing-store";
import type { CenterSize, MetalKey, RingDraft, StoneCategory, StoneType } from "@/types/pricing";

interface VariantRowState {
  size: CenterSize;
  enabled: boolean;
  overrideWeight: string; // empty if using stepped weight
  sideCarats: string;
}

const ALL_METALS_KEYS: MetalKey[] = ["silver", "10k", "14k", "18k", "platinum"];

const STEP_CHIPS = ["0.25", "0.50", "0.75", "1.00"] as const;

export function V2AddMultipleForm({ category }: { category: StoneCategory }) {
  const formId = useId();
  const rates = usePricingStore((s) => s.rates);
  const params = usePricingStore((s) => s.params);
  const shipping = usePricingStore((s) => s.shippingByCategory[category]);
  const isOwner = usePricingStore((s) => s.isOwner);

  const stoneOptions = getCategoryStoneTypes(category);

  // Form states
  const [metal, setMetal] = useState<MetalKey>("silver");
  const [stoneType, setStoneType] = useState<StoneType>(() => STONE_CATEGORIES[category].defaultStone);
  const [baseGrams, setBaseGrams] = useState("3.0");
  const [stepGrams, setStepGrams] = useState("0.5");

  // Detailed variant overrides per size
  const [variants, setVariants] = useState<Record<CenterSize, VariantRowState>>(() => {
    return Object.fromEntries(
      CENTER_SIZES.map((size) => [
        size,
        { size, enabled: true, overrideWeight: "", sideCarats: "" },
      ])
    ) as Record<CenterSize, VariantRowState>;
  });

  // Calculate default stepped weights based on enabled sizes order
  const calculatedRows = useMemo(() => {
    const base = toNonNegative(baseGrams, 0);
    const step = toNonNegative(stepGrams, 0);
    const defaultWeights = steppedWeights(base, step, CENTER_SIZES.length);

    return CENTER_SIZES.map((size, index) => {
      const v = variants[size] || {
        size,
        enabled: true,
        overrideWeight: "",
        sideCarats: "",
      };
      const autoWeight = defaultWeights[index] ?? base;
      const weight =
        v.overrideWeight && toNonNegative(v.overrideWeight, 0) > 0
          ? toNonNegative(v.overrideWeight)
          : autoWeight;
      const sideCarats = toNonNegative(v.sideCarats, 0);

      const seriesTitle = `${STONE_META[stoneType].short} Series`;
      const draft: RingDraft = {
        kind: "multiple",
        name: `${STONE_META[stoneType].short} ${size}ct`,
        metal,
        stoneType,
        grams: weight,
        centerSize: size,
        sideCarats,
      };

      const cost = calcCost(draft, rates);
      const price = calcPrice(cost.total, params, shipping);

      // Also compute all 5 metals for this specific size variant
      const metalVariants = ALL_METALS_KEYS.map((mKey) => {
        const convertedWeight = convertMetalWeight(weight, metal, mKey);
        const mDraft: RingDraft = {
          kind: "multiple",
          name: `${STONE_META[stoneType].short} ${size}ct (${METAL_LABEL[mKey]})`,
          metal: mKey,
          stoneType,
          grams: convertedWeight,
          centerSize: size,
          sideCarats,
        };
        const mCost = calcCost(mDraft, rates);
        const mPrice = calcPrice(mCost.total, params, shipping);
        return {
          metal: mKey,
          label: METAL_LABEL[mKey],
          weight: convertedWeight,
          cost: mCost,
          price: mPrice,
          draft: mDraft,
          seriesTitle,
        };
      });

      return {
        size,
        enabled: v.enabled,
        weight,
        isCustomWeight: Boolean(v.overrideWeight),
        sideCarats,
        cost,
        price,
        draft,
        metalVariants,
      };
    });
  }, [baseGrams, stepGrams, variants, metal, stoneType, rates, params, shipping]);

  const activeRows = calculatedRows.filter((r) => r.enabled);

  // Metal switcher with auto density scaling
  const handleMetalChange = (nextMetal: MetalKey) => {
    const currentBase = parseFloat(baseGrams);
    if (Number.isFinite(currentBase) && currentBase > 0 && nextMetal !== metal) {
      const newBase = convertMetalWeight(currentBase, metal, nextMetal);
      const currentStep = toNonNegative(stepGrams, 0);
      const newStep = currentStep > 0 ? convertMetalWeight(currentStep, metal, nextMetal) : 0;

      setMetal(nextMetal);
      setBaseGrams(String(newBase));
      if (currentStep > 0) setStepGrams(String(newStep));
      toast(`Converted weights to ${METAL_LABEL[nextMetal]} (${METAL_WEIGHT_FACTOR[nextMetal]}× density)`);
    } else {
      setMetal(nextMetal);
    }
  };

  // Toggle individual size variant
  const toggleVariant = (size: CenterSize) => {
    setVariants((prev) => ({
      ...prev,
      [size]: { ...prev[size], enabled: !prev[size].enabled },
    }));
  };

  // Select / Deselect All Sizes
  const setAllVariants = (enabled: boolean) => {
    setVariants((prev) => {
      const next = { ...prev };
      for (const size of CENTER_SIZES) {
        next[size] = { ...next[size], enabled };
      }
      return next;
    });
  };

  // Individual variant updates
  const updateVariantSide = (size: CenterSize, sideCarats: string) => {
    setVariants((prev) => ({
      ...prev,
      [size]: { ...prev[size], sideCarats },
    }));
  };

  // Clear form
  const handleReset = () => {
    setBaseGrams("3.0");
    setStepGrams("0.5");
    setVariants(
      Object.fromEntries(
        CENTER_SIZES.map((size) => [
          size,
          { size, enabled: true, overrideWeight: "", sideCarats: "" },
        ])
      ) as Record<CenterSize, VariantRowState>
    );
    toast("Multiple items form cleared");
  };

  const centerRates = rates.stones[stoneType].center;

  return (
    <div className="space-y-6">
      <form onSubmit={(e) => e.preventDefault()} className="space-y-6">
        {/* Configuration Header Card */}
        <div className="grid gap-4 sm:grid-cols-2">

          {/* Base Metal Type */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Base Reference Metal
              </Label>
              <span className="text-[10px] text-primary font-medium">
                {METAL_WEIGHT_FACTOR[metal]}× Density
              </span>
            </div>
            <Select value={metal} onValueChange={(v) => handleMetalChange(v as MetalKey)}>
              <SelectTrigger className="bg-card">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {METALS.map((m) => (
                  <SelectItem key={m.key} value={m.key}>
                    {m.label} ({formatUSD(rates.metalPerGram[m.key])}/g)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Center Stone Type */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Diamond / Stone Type
            </Label>
            <Select value={stoneType} onValueChange={(v) => setStoneType(v as StoneType)}>
              <SelectTrigger className="bg-card">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {stoneOptions.map((s) => (
                  <SelectItem key={s.key} value={s.key}>
                    <div className="flex items-center gap-2">
                      <span className="size-2 rounded-full" style={{ background: s.colorVar }} />
                      <span>{s.label}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Stepped Weights Engine */}
        <div className="rounded-xl border bg-accent/25 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-3">
            <div>
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <Layers className="size-4 text-primary" /> Stepped Weight Calculation
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Automatically scales base weight as stone size increases (auto-converted to other metals)
              </p>
            </div>
            <div className="text-xs text-muted-foreground">
              Base: <span className="font-mono text-primary font-semibold">{METAL_LABEL[metal]}</span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor={`${formId}-base`} className="text-xs font-medium">
                Starting Weight for 0.50 ct (g)
              </Label>
              <Input
                id={`${formId}-base`}
                type="number"
                inputMode="decimal"
                step={0.05}
                min={0}
                placeholder="e.g. 3.0"
                value={baseGrams}
                onChange={(e) => setBaseGrams(e.target.value)}
                className="bg-card font-mono text-base font-semibold"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor={`${formId}-step`} className="text-xs font-medium">
                  Add Per Size (g)
                </Label>
                <div className="flex items-center gap-1">
                  {STEP_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setStepGrams(chip)}
                      className={cn(
                        "rounded px-1.5 py-0.5 text-[10px] font-semibold transition-colors",
                        stepGrams === chip
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground hover:bg-muted-foreground/20"
                      )}
                    >
                      +{chip}g
                    </button>
                  ))}
                </div>
              </div>
              <Input
                id={`${formId}-step`}
                type="number"
                inputMode="decimal"
                step={0.05}
                min={0}
                placeholder="e.g. 0.5"
                value={stepGrams}
                onChange={(e) => setStepGrams(e.target.value)}
                className="bg-card font-mono text-base font-semibold"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2 lg:col-span-1">
              <Label className="text-xs font-medium">Base Weight Span</Label>
              <div className="flex h-9 items-center justify-between rounded-md border bg-card px-3 text-sm">
                <span className="text-xs text-muted-foreground">0.50ct → 5.00ct:</span>
                <span className="font-mono font-bold text-primary">
                  {activeRows.length > 0
                    ? `${activeRows[0].weight}g → ${activeRows[activeRows.length - 1].weight}g`
                    : "—"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Size Selection Chips & Controls */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Active Center Sizes ({activeRows.length}/{CENTER_SIZES.length} Selected)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAllVariants(true)}
                className="text-xs font-medium text-primary hover:underline"
              >
                Select All
              </button>
              <span className="text-muted-foreground text-xs">·</span>
              <button
                type="button"
                onClick={() => setAllVariants(false)}
                className="text-xs font-medium text-muted-foreground hover:text-foreground"
              >
                Clear All
              </button>
            </div>
          </div>

          {/* Size Pills */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {CENTER_SIZES.map((size) => {
              const active = variants[size]?.enabled ?? true;
              const rate = centerRates[size];
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => toggleVariant(size)}
                  className={cn(
                    "flex flex-col items-start gap-1 rounded-lg border p-2.5 text-left transition-all",
                    active
                      ? "border-primary bg-primary/10 shadow-xs ring-1 ring-primary/20"
                      : "border-border/60 bg-muted/30 opacity-60 hover:opacity-100"
                  )}
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="font-bold text-sm text-foreground">{size} ct</span>
                    <span
                      className={cn(
                        "flex size-4 items-center justify-center rounded-full text-[10px]",
                        active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                      )}
                    >
                      {active ? <Check className="size-2.5" /> : null}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-muted-foreground">
                    Stone: {formatUSD(rate)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Cross-Metal Pricing Matrix */}
        <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                  <Sparkles className="size-4 text-primary" /> Cross-Metal Pricing Matrix (All Sizes × All Metals)
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  View listed MRPs across Silver, 10K, 14K, 18K, and Platinum in one clean grid
                </p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border bg-card shadow-xs">
              <table className="w-full text-left text-sm">
                <thead className="border-b bg-muted/50 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                  <tr>
                    <th className="py-2.5 px-3">Size</th>
                    <th className="py-2.5 px-3">Side ct</th>
                    {ALL_METALS_KEYS.map((m) => {
                      const sourceRows = activeRows.length > 0 ? activeRows : calculatedRows;
                      const weights = sourceRows.map(
                        (r) => r.metalVariants.find((mv) => mv.metal === m)?.weight ?? 0
                      );
                      const minW = weights.length > 0 ? Math.min(...weights) : 0;
                      const maxW = weights.length > 0 ? Math.max(...weights) : 0;
                      const weightLabel =
                        maxW > 0 ? (minW === maxW ? `${minW}g` : `${minW}g–${maxW}g`) : null;

                      return (
                        <th key={m} className="py-2.5 px-3 text-right">
                          <div>
                            <span>{METAL_LABEL[m]}</span>
                            <span className="block text-[10px] text-muted-foreground font-normal lowercase">
                              {METAL_WEIGHT_FACTOR[m]}×
                              {weightLabel ? ` · ${weightLabel}` : ""}
                            </span>
                          </div>
                        </th>
                      );
                    })}
                    <th className="py-2.5 px-3 text-center">Active</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {calculatedRows.map((row) => {
                    const active = row.enabled;
                    return (
                      <tr
                        key={row.size}
                        className={cn(
                          "transition-colors",
                          active ? "hover:bg-muted/30" : "bg-muted/10 opacity-40"
                        )}
                      >
                        {/* Size */}
                        <td className="py-2.5 px-3 font-bold text-foreground whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5">
                            <span
                              className="size-2 rounded-full"
                              style={{ background: STONE_META[stoneType].colorVar }}
                            />
                            {row.size} ct
                          </span>
                          <span className="block text-[11px] font-normal text-muted-foreground font-mono">
                            Stone: {formatUSD(row.cost.center)}
                          </span>
                        </td>

                        {/* Side Stones with inline input */}
                        <td className="py-2 px-3">
                          <div className="flex items-center gap-1 max-w-[85px]">
                            <Input
                              type="number"
                              inputMode="decimal"
                              step={0.01}
                              min={0}
                              disabled={!active}
                              value={variants[row.size]?.sideCarats ?? ""}
                              placeholder="0"
                              onChange={(e) => updateVariantSide(row.size, e.target.value)}
                              className="h-7 px-2 font-mono text-xs bg-card"
                            />
                            <span className="text-[11px] text-muted-foreground">ct</span>
                          </div>
                        </td>

                        {/* 5 Metal Cells */}
                        {row.metalVariants.map((mv) => (
                          <td key={mv.metal} className="py-2 px-3 text-right">
                            <div className="font-mono font-bold text-xs text-foreground inline-flex items-center justify-end gap-1">
                              <span>{formatUSD(mv.price.mrp)}</span>
                              <CopyButton value={toPlainAmount(mv.price.mrp)} label={`${mv.label} ${row.size}ct MRP`} />
                            </div>
                            {isOwner && (
                              <div className="text-[10px] text-success font-semibold font-mono">
                                +{formatUSD(mv.price.profit)}
                              </div>
                            )}
                          </td>
                        ))}

                        {/* Active toggle */}
                        <td className="py-2.5 px-3 text-center">
                          <button
                            type="button"
                            onClick={() => toggleVariant(row.size)}
                            className={cn(
                              "rounded px-2 py-0.5 text-[11px] font-semibold transition-colors",
                              active
                                ? "bg-primary/10 text-primary hover:bg-primary/20"
                                : "bg-muted text-muted-foreground hover:bg-muted-foreground/20"
                            )}
                          >
                            {active ? "On" : "Off"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

        {/* Live Batch Summary Bar & Clear */}
        <div className="flex flex-col gap-4 rounded-xl border bg-gradient-to-r from-accent/50 to-primary/5 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="border-primary/40 bg-primary/10 text-primary font-bold">
                {`${activeRows.length * ALL_METALS_KEYS.length} Variants (${activeRows.length} Sizes × 5 Metals)`}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {STONE_META[stoneType].label}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              <span>
                Metals:{" "}
                <strong className="text-foreground">
                  {ALL_METALS_KEYS.map((m) => METAL_LABEL[m]).join(", ")}
                </strong>
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleReset}
              className="text-xs"
            >
              <RotateCcw className="size-3.5" /> Clear
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
