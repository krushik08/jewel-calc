"use client";

import Link from "next/link";
import { useState } from "react";
import { Gem, Lock, LogOut } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PinDialog } from "@/components/jewel-calc/owner/pin-dialog";
import { ResetDialog } from "@/components/jewel-calc/layout/reset-dialog";
import { STONE_CATEGORIES, STONE_CATEGORY_LIST, STONE_META } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { usePricingStore } from "@/store/pricing-store";
import type { StoneCategory } from "@/types/pricing";

export function AppHeader({ category }: { category: StoneCategory }) {
  const isOwner = usePricingStore((s) => s.isOwner);
  const logout = usePricingStore((s) => s.logout);
  const [pinOpen, setPinOpen] = useState(false);

  const activeCategory = STONE_CATEGORIES[category];

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b pb-5 print:hidden">
      <div className="flex items-center gap-3">
        <div className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary via-[oklch(0.68_0.21_50)] to-amber-500 text-primary-foreground shadow-md shadow-primary/30 transition-all">
          <Gem className="size-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl leading-none sm:text-3xl">Jewel Calc</h1>
            <Badge
              variant="outline"
              className="border-primary/40 bg-primary/10 px-1.5 py-0 text-[10px] font-bold text-primary"
            >
              {activeCategory.short}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {activeCategory.label} · From cost to MRP, in seconds.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {/* Stone Category Route Switcher (LGD vs Moissanite) */}
        <nav
          aria-label="Stone category"
          className="flex items-center rounded-lg border border-border/80 bg-muted/50 p-0.5 shadow-xs"
        >
          {STONE_CATEGORY_LIST.map((item) => {
            const isActive = item.key === category;
            const dotColor = STONE_META[item.defaultStone].colorVar;
            return (
              <Link
                key={item.key}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-all",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
                title={`Open ${item.label} calculator (${item.href})`}
              >
                <span
                  className={cn("size-2 rounded-full", isActive && "ring-1 ring-white/70")}
                  style={{ background: dotColor }}
                />
                <span>{item.short}</span>
                <span
                  className={cn(
                    "hidden sm:inline text-[10px] font-normal",
                    isActive ? "opacity-90" : "text-muted-foreground"
                  )}
                >
                  {item.key === "lgd" ? "Lab Diamond" : "Moiss."}
                </span>
              </Link>
            );
          })}
        </nav>

        <ResetDialog />

        <Badge
          variant="outline"
          className={cn(
            "px-3 py-1",
            isOwner ? "border-primary/30 bg-accent text-accent-foreground" : "bg-card"
          )}
        >
          {isOwner ? "Owner Mode" : "Employee View"}
        </Badge>

        {isOwner ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              logout();
              toast("Logged out");
            }}
          >
            <LogOut /> Logout
          </Button>
        ) : (
          <Button size="sm" onClick={() => setPinOpen(true)}>
            <Lock /> Owner Login
          </Button>
        )}
      </div>

      <PinDialog open={pinOpen} onOpenChange={setPinOpen} />
    </header>
  );
}

