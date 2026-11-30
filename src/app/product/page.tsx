import type { Metadata } from "next";
import { ProductWorkspace } from "@/components/product/ProductWorkspace";

export const metadata: Metadata = {
  title: "Treasury Workspace",
  description:
    "Interactive PayPilot AI treasury control center: policy engine, automated rules, read-only verification connectors and a full audit ledger.",
};

export default function ProductPage() {
  return <ProductWorkspace />;
}
