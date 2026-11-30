import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 text-center">
      <p className="font-mono text-sm text-emerald-400">404 • ROUTE NOT WHITELISTED</p>
      <h1 className="mt-3 text-3xl font-semibold text-white">This page doesn&apos;t exist</h1>
      <p className="mt-3 text-slate-400">The address you requested failed policy verification. Funds — and pages — stay where they belong.</p>
      <Link href="/" className="btn-primary mt-8">
        <ArrowLeft className="h-4 w-4" /> Back to Home
      </Link>
    </section>
  );
}
