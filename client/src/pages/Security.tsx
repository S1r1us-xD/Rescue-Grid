import { useState } from "react";
import { motion } from "framer-motion";
import { ShieldCheck, Code2, Database, KeyRound, CheckCircle2, XCircle, ArrowDown } from "lucide-react";
import AppShell from "../components/layout/AppShell";
import { testXSS, testInjection, testRateLimit } from "../services/security";

const XSS_PRESETS = [`<script>alert('XSS')</script>`, `<img src=x onerror=alert('XSS')>`, `<svg onload=alert('XSS')>`];
const INJECTION_PRESETS = [`' OR '1'='1`, `"; DROP TABLE requests; --`];

export default function Security() {
  return (
    <AppShell>
      <Header />
      <ThreeCards />
      <FlowDiagram />
      <StatusPanel />
      <TestLab />
      <ProtectedAreas />
      <WhyItMatters />
    </AppShell>
  );
}

function Header() {
  return (
    <section className="max-w-5xl mx-auto px-6 pt-14 pb-6 text-center">
      <h1 className="font-display font-extrabold text-3xl text-ink mb-2">Security Center</h1>
      <p className="text-ink-soft">How RescueGrid protects its data — and its users.</p>
    </section>
  );
}

function ThreeCards() {
  const cards = [
    {
      Icon: Code2,
      title: "XSS Prevention",
      body: "RescueGrid treats every submitted report, comment, and note as untrusted data. Content is validated, sanitized, and safely rendered so malicious scripts can never execute inside the dashboard — even on a live map viewed by hundreds of volunteers at once.",
    },
    {
      Icon: Database,
      title: "Input Validation & Injection Prevention",
      body: "Every field, every filter, and every query parameter is validated against a strict schema before it reaches the database. All database access uses parameterized prepared statements, so malicious input can never be interpreted as a database command.",
    },
    {
      Icon: KeyRound,
      title: "Authentication & Rate Limiting",
      body: "Reporting a flood emergency stays fast and simple, but claiming, updating, or resolving a request requires a verified volunteer account. Submission and login endpoints are rate-limited to stop spam and abuse from burying real emergencies.",
    },
  ];
  return (
    <section className="max-w-6xl mx-auto px-6 py-8 grid md:grid-cols-3 gap-5">
      {cards.map(({ Icon, title, body }) => (
        <div key={title} className="card p-5">
          <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center mb-3">
            <Icon className="text-accent" size={20} />
          </div>
          <h3 className="font-display font-bold text-ink mb-2">{title}</h3>
          <p className="text-sm text-ink-soft leading-relaxed">{body}</p>
        </div>
      ))}
    </section>
  );
}

function FlowDiagram() {
  const steps = [
    "Volunteer / Reporter Input", "Rate Limit Check", "Input Validation", "Sanitization",
    "Authenticated Action? (role check)", "Safe Rendering", "Protected Dashboard",
  ];
  return (
    <section className="max-w-2xl mx-auto px-6 py-8">
      <div className="card p-6">
        <h3 className="font-display font-bold text-ink mb-4 text-center">Combined Security Flow</h3>
        <div className="flex flex-col items-center">
          {steps.map((s, i) => (
            <div key={s} className="flex flex-col items-center">
              <div className="px-4 py-2 rounded-lg bg-cream-100 border border-cream-200 text-sm font-semibold text-ink text-center">{s}</div>
              {i < steps.length - 1 && <ArrowDown size={16} className="text-ink-soft my-1" />}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function StatusPanel() {
  const items = ["XSS Protection", "Input Validation", "Injection Prevention", "Rate Limiting", "Role-Based Access Control"];
  return (
    <section className="max-w-3xl mx-auto px-6 py-8">
      <div className="card p-5 grid sm:grid-cols-2 gap-3">
        {items.map((i) => (
          <div key={i} className="flex items-center justify-between text-sm font-semibold text-ink bg-green-50 border border-green-200 rounded-lg px-3 py-2">
            {i} <span className="text-status-resolved inline-flex items-center gap-1 text-xs"><CheckCircle2 size={14} /> ACTIVE</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function TestLab() {
  const [tab, setTab] = useState<"xss" | "injection" | "rate">("xss");
  return (
    <section id="test-lab" className="max-w-3xl mx-auto px-6 py-10">
      <h2 className="font-display font-extrabold text-xl text-ink mb-1 flex items-center gap-2">
        <ShieldCheck size={20} /> Security Test Lab
      </h2>
      <p className="text-sm text-ink-soft mb-5">Submit a real payload and see, live, that it's neutralized — not a static badge.</p>

      <div className="flex gap-2 mb-5">
        {(["xss", "injection", "rate"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`text-xs font-bold px-3 py-2 rounded-lg border ${tab === t ? "bg-ink text-white border-ink" : "border-border text-ink-soft"}`}>
            {t === "xss" ? "XSS Test" : t === "injection" ? "Injection Test" : "Rate Limit Test"}
          </button>
        ))}
      </div>

      {tab === "xss" && <XSSTab />}
      {tab === "injection" && <InjectionTab />}
      {tab === "rate" && <RateTab />}
    </section>
  );
}

function ResultCard({ verdict, children }: { verdict: "SAFE" | "BLOCKED"; children: React.ReactNode }) {
  const ok = verdict === "SAFE";
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      className={`rounded-xl border p-4 mt-4 ${ok ? "bg-green-50 border-green-200" : "bg-amber-50 border-amber-300"}`}>
      <p className={`text-sm font-bold flex items-center gap-1.5 mb-1 ${ok ? "text-status-resolved" : "text-urgency-medium"}`}>
        {ok ? <CheckCircle2 size={16} /> : <XCircle size={16} />} {verdict === "SAFE" ? "✓ SAFE" : "⚠ BLOCKED"}
      </p>
      <div className="text-sm text-ink-soft">{children}</div>
    </motion.div>
  );
}

function XSSTab() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);

  async function run() {
    setLoading(true);
    try {
      setResult(await testXSS(input));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card p-5">
      <textarea value={input} onChange={(e) => setInput(e.target.value)} rows={2} placeholder="Enter a test report description..." className="input resize-none mb-2" />
      <div className="flex flex-wrap gap-2 mb-3">
        {XSS_PRESETS.map((p) => (
          <button key={p} onClick={() => setInput(p)} className="text-[11px] font-mono px-2 py-1 rounded bg-cream-100 border border-cream-200 text-ink-soft hover:bg-cream-200">
            {p}
          </button>
        ))}
      </div>
      <button onClick={run} disabled={!input || loading} className="btn-secondary">
        {loading ? "Testing..." : "Test Secure Rendering"}
      </button>
      {result && (
        <ResultCard verdict={result.verdict}>
          <p className="mb-1"><span className="font-semibold text-ink">Sanitized output:</span> <code className="bg-white px-1.5 py-0.5 rounded border border-border">{result.sanitized || "(empty — all markup stripped)"}</code></p>
          <p>{result.explanation}</p>
        </ResultCard>
      )}
    </div>
  );
}

function InjectionTab() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);

  async function run() {
    setLoading(true);
    try {
      setResult(await testInjection(input));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card p-5">
      <textarea value={input} onChange={(e) => setInput(e.target.value)} rows={2} placeholder="Enter a test search / filter value..." className="input resize-none mb-2" />
      <div className="flex flex-wrap gap-2 mb-3">
        {INJECTION_PRESETS.map((p) => (
          <button key={p} onClick={() => setInput(p)} className="text-[11px] font-mono px-2 py-1 rounded bg-cream-100 border border-cream-200 text-ink-soft hover:bg-cream-200">
            {p}
          </button>
        ))}
      </div>
      <button onClick={run} disabled={!input || loading} className="btn-secondary">
        {loading ? "Testing..." : "Test Safe Query"}
      </button>
      {result && (
        <ResultCard verdict={result.verdict}>
          <p className="mb-1">Matches found: <strong>{result.matchCount}</strong> · DB rows before: <strong>{result.databaseRowCountBefore}</strong> · after: <strong>{result.databaseRowCountAfter}</strong></p>
          <p>{result.explanation}</p>
        </ResultCard>
      )}
    </div>
  );
}

function RateTab() {
  const [result, setResult] = useState<any | null>(null);
  const [clicking, setClicking] = useState(false);

  async function fire() {
    setClicking(true);
    setResult(await testRateLimit());
    setClicking(false);
  }

  return (
    <div className="card p-5">
      <p className="text-sm text-ink-soft mb-3">Click rapidly to simulate a burst of submissions.</p>
      <button onClick={fire} disabled={clicking} className="btn-secondary">Simulate Rapid Submission</button>
      {result && (
        <ResultCard verdict={result.verdict}>
          <p className="mb-1">Requests in last 10s: <strong>{result.requestsInLast10s}</strong></p>
          <p>{result.explanation}</p>
        </ResultCard>
      )}
    </div>
  );
}

function ProtectedAreas() {
  const items = [
    "Report Descriptions", "Location / Landmark Notes", "Volunteer Comments", "Search & Filter Queries",
    "Claim / Status Actions (auth required)", "Broadcast Alerts (coordinator-only, sanitized)",
    "Contact Info Visibility (restricted to claimed volunteer)", "Data Exports (CSV-injection safe, logged)",
  ];
  return (
    <section className="max-w-3xl mx-auto px-6 py-10">
      <h2 className="font-display font-bold text-ink mb-4">Protected areas checklist</h2>
      <div className="grid sm:grid-cols-2 gap-2">
        {items.map((i) => (
          <div key={i} className="flex items-center gap-2 text-sm text-ink-soft"><CheckCircle2 size={14} className="text-status-resolved shrink-0" /> {i}</div>
        ))}
      </div>
    </section>
  );
}

function WhyItMatters() {
  return (
    <section className="bg-cream-50 py-14 mt-6">
      <div className="max-w-2xl mx-auto px-6 text-center">
        <h2 className="font-display font-bold text-ink mb-3">Why these techniques matter</h2>
        <p className="text-sm text-ink-soft leading-relaxed">
          RescueGrid exists specifically because information during a flood is chaotic and urgent — which makes it
          an unusually attractive target for both accidental misuse and deliberate abuse. XSS protection ensures a
          single malicious report can't compromise every volunteer viewing the live dashboard. Input validation and
          injection prevention ensure the flood of fast, messy, urgent submissions can never manipulate the
          underlying database. Authentication and rate limiting ensure the system stays available and trustworthy
          under load — so that during the exact moment people need it most, real emergencies aren't buried under
          spam or fake reports.
        </p>
      </div>
    </section>
  );
}
