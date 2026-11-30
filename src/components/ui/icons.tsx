import {
  AlertTriangle,
  Bot,
  CircleDollarSign,
  Film,
  GitPullRequest,
  HardDrive,
  BookOpen,
  Languages,
  Link2,
  MessageSquare,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Webhook,
  type LucideIcon,
} from "lucide-react";
import type { ConnectorId, ScenarioIcon } from "@/types";

export function GithubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.26 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

export function PayPilotLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="pp-logo-grad" x1="4" y1="2" x2="28" y2="30" gradientUnits="userSpaceOnUse">
          <stop stopColor="#34D399" />
          <stop offset="1" stopColor="#06B6D4" />
        </linearGradient>
      </defs>
      <path
        d="M16 2.5 4.5 6.8v8.4c0 7.1 4.9 12.4 11.5 14.3 6.6-1.9 11.5-7.2 11.5-14.3V6.8L16 2.5Z"
        fill="url(#pp-logo-grad)"
        fillOpacity="0.14"
        stroke="url(#pp-logo-grad)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M11 20.5V11h5.2a3.4 3.4 0 0 1 0 6.8H13" stroke="url(#pp-logo-grad)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m17.5 21.5 2.2 2.2 4-4.4" stroke="#34D399" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export const SCENARIO_ICONS: Record<ScenarioIcon, LucideIcon> = {
  shield: ShieldCheck,
  message: MessageSquare,
  film: Film,
  languages: Languages,
  link: Link2,
  alert: AlertTriangle,
  sparkles: Sparkles,
};

export const CONNECTOR_ICONS: Record<ConnectorId, LucideIcon> = {
  github: GitPullRequest,
  discord: Bot,
  drive: HardDrive,
  gitbook: BookOpen,
  solana: CircleDollarSign,
  guardrail: ShieldAlert,
  webhook: Webhook,
};

export function ConnectorGlyph({ id, className }: { id: ConnectorId; className?: string }) {
  if (id === "github") return <GithubIcon className={className} />;
  const Icon = CONNECTOR_ICONS[id];
  return <Icon className={className} />;
}
