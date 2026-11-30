import type { Metadata } from "next";
import { MissionHero } from "@/components/about/MissionHero";
import { SecurityFlow } from "@/components/about/SecurityFlow";
import { FaqAccordion } from "@/components/about/FaqAccordion";
import { TechStack } from "@/components/about/TechStack";

export const metadata: Metadata = {
  title: "Architecture & Security",
  description:
    "Why autonomous treasury needs deterministic guardrails: PayPilot AI's 5-stage air-gapped security flow, threat model and technical stack.",
};

export default function AboutPage() {
  return (
    <>
      <MissionHero />
      <SecurityFlow />
      <FaqAccordion />
      <TechStack />
    </>
  );
}
