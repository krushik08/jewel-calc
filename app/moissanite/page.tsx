import type { Metadata } from "next";

import { JewelCalcApp } from "@/components/jewel-calc/jewel-calc-app";

export const metadata: Metadata = {
  title: "Jewel Calc — Moissanite Pricing",
  description: "Item cost, selling price and MRP calculator for Moissanite & Old Mine Moissanite jewellery.",
};

export default function MoissanitePage() {
  return <JewelCalcApp category="moissanite" />;
}
