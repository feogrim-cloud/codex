import Link from "next/link";

export default function LandingPage() {
  return (
    <section className="space-y-8">
      <h1 className="text-4xl font-bold">SEO Pulse for Yandex Webmaster</h1>
      <p className="max-w-3xl text-slate-300">
        Production-ready SaaS for query analytics with operational and historical layers, secure OAuth,
        and queue-based synchronization.
      </p>
      <div className="flex gap-3">
        <Link className="rounded bg-blue-600 px-4 py-2" href="/auth/sign-up">Start free</Link>
        <Link className="rounded border border-slate-700 px-4 py-2" href="/projects">View dashboard</Link>
      </div>
    </section>
  );
}
