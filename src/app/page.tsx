import { Hero } from "@/components/home/Hero";
import { ScenarioConsole } from "@/components/home/ScenarioConsole";
import { SecurityBento } from "@/components/home/SecurityBento";
import { ConnectorsStrip } from "@/components/home/ConnectorsStrip";
import { AuditPreview } from "@/components/home/AuditPreview";

export default function HomePage() {
  return (
    <>
      <Hero />
      <ScenarioConsole />
      <SecurityBento />
      <ConnectorsStrip />
      <AuditPreview />
    </>
  );
}
