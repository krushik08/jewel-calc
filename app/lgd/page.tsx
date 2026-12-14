import type { Metadata } from "next";

import { JewelCalcApp } from "@/components/jewel-calc/jewel-calc-app";

export const metadata: Metadata = {
  title: "Jewel Calc — Lab Grown Diamond Pricing",
  description: "Item cost, selling price and MRP calculator for Lab Grown Diamond & Old Mine Cut jewellery.",
};

export default function LgdPage() {
  return <JewelCalcApp category="lgd" />;
}
