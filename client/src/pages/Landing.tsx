import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useEffect } from "react";
import {
  MapPin, Users, ShieldCheck, Wifi, Rss, Map as MapIcon, Layers, UserCheck2,
  FileWarning, Split, EyeOff, MessageSquareOff, ArrowRight,
} from "lucide-react";
import AppShell from "../components/layout/AppShell";
import UrgencyBadge from "../components/ui/UrgencyBadge";

export default function Landing() {
  useEffect(() => {
    if (window.location.hash) {
      const el = document.querySelector(window.location.hash);
      if (el) setTimeout(() => el.scrollIntoView({ behavior: "smooth" }), 100);
    }
  }, []);

  return (
    <AppShell>
      <Hero />
      <TrustIndicators />
      <ProblemSection />
      <SolutionSection />
      <HowItWorks />
    </AppShell>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-cream-50 to-surface">
      <div className="max-w-7xl mx-auto px-6 pt-16 pb-20 grid lg:grid-cols-2 gap-12 items-center">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <h1 className="font-display font-extrabold text-4xl sm:text-5xl leading-[1.08] text-ink mb-5">
            Flood reports are scattered everywhere.
            <br />
            <span className="text-accent">Rescue teams shouldn't have to search for them.</span>
          </h1>
          <p className="text-base sm:text-lg text-ink-soft leading-relaxed mb-8 max-w-lg">
            RescueGrid centralizes rescue requests from every platform into one live, structured
            dashboard — so volunteers can see what's needed, where, and act in minutes instead of hours.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/report" className="btn-primary !px-6 !py-3 !text-base">
              Report an Emergency
            </Link>
            <Link to="/dashboard" className="btn-ghost !px-6 !py-3 !text-base">
              View Live Dashboard
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="relative"
        >
          <div className="card p-5 relative bg-surface-raised">
            <div className="flex items-center justify-between mb-4">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-urgency-critical">
                <span className="live-dot" /> LIVE
              </span>
              <span className="text-xs text-ink-soft font-mono">47 active · 12 resolved today</span>
            </div>

            <div className="rounded-xl bg-cream-100 h-40 mb-4 relative overflow-hidden border border-cream-200">
              {[
                { top: "30%", left: "40%", tone: "critical" },
                { top: "55%", left: "65%", tone: "high" },
                { top: "70%", left: "25%", tone: "medium" },
              ].map((p, i) => (
                <span
                  key={i}
                  className="absolute live-dot"
                  style={{
                    top: p.top,
                    left: p.left,
                    backgroundColor: p.tone === "critical" ? "#DC2626" : p.tone === "high" ? "#EA580C" : "#D97706",
                  }}
                />
              ))}
              <MapIcon className="absolute bottom-2 right-2 text-brown-500/40" size={22} />
            </div>

            <div className="card !shadow-none border-l-4 border-l-urgency-critical p-3">
              <UrgencyBadge urgency="critical" size="sm" />
              <p className="text-sm font-semibold text-ink mt-2">
                Boat needed — 3 people, elderly — Ward 12 — CRITICAL
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function TrustIndicators() {
  const items = [
    { Icon: ShieldCheck, label: "No signup needed to report" },
    { Icon: UserCheck2, label: "Volunteer-verified accounts" },
    { Icon: MapPin, label: "Open, transparent request status" },
    { Icon: Wifi, label: "Built for low-bandwidth conditions" },
  ];
  return (
    <section className="border-y border-border bg-surface-raised">
      <div className="max-w-7xl mx-auto px-6 py-6 grid grid-cols-2 md:grid-cols-4 gap-4">
        {items.map(({ Icon, label }) => (
          <div key={label} className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-ink-soft">
            <Icon size={16} className="text-accent shrink-0" />
            {label}
          </div>
        ))}
      </div>
    </section>
  );
}

function ProblemSection() {
  const cards = [
    { Icon: Split, title: "Scattered platforms", body: "A rescue request on Twitter, another on a WhatsApp group, another on Instagram — no one sees the full picture." },
    { Icon: Users, title: "Duplicate effort", body: "Three different volunteer groups drive to the same address while another street gets no help at all." },
    { Icon: FileWarning, title: "Lost in the noise", body: "Urgent, life-or-death messages get buried under hundreds of unrelated posts within minutes." },
    { Icon: EyeOff, title: "No status visibility", body: "No one knows if a request has already been handled, so help either never arrives — or arrives twice." },
  ];
  return (
    <section className="max-w-7xl mx-auto px-6 py-20">
      <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-ink mb-10 text-center">
        Why flood response breaks down.
      </h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {cards.map(({ Icon, title, body }) => (
          <div key={title} className="card p-5">
            <Icon className="text-urgency-high mb-3" size={22} />
            <h3 className="font-display font-bold text-ink mb-1.5">{title}</h3>
            <p className="text-sm text-ink-soft leading-relaxed">{body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function SolutionSection() {
  const cards = [
    { Icon: Rss, title: "Live Request Feed", body: "Every rescue request appears instantly, structured and sorted by urgency." },
    { Icon: MapIcon, title: "Live Map", body: "See exactly where help is needed, clustered by area." },
    { Icon: UserCheck2, title: "Claim & Track", body: "Volunteers claim a request so no one else duplicates the effort." },
    { Icon: Layers, title: "Structured Reports", body: "Chaotic social posts become clean, actionable request cards." },
    { Icon: Users, title: "Role-Based Coordination", body: "Reporters, volunteers, and coordinators each get the right view." },
    { Icon: MessageSquareOff, title: "Built to Stay Up", body: "Rate-limited and validated so spam can't drown out real emergencies." },
  ];
  return (
    <section className="bg-cream-50 py-20">
      <div className="max-w-7xl mx-auto px-6">
        <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-ink mb-10 text-center">
          One dashboard. Every request. Real time.
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {cards.map(({ Icon, title, body }) => (
            <div key={title} className="card p-5 bg-surface-raised">
              <div className="w-9 h-9 rounded-lg bg-brown-500/10 flex items-center justify-center mb-3">
                <Icon className="text-brown-600" size={18} />
              </div>
              <h3 className="font-display font-bold text-ink mb-1.5">{title}</h3>
              <p className="text-sm text-ink-soft leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    { n: "01", title: "Report", body: "Anyone can submit a rescue request in under 30 seconds — no signup required." },
    { n: "02", title: "Structure", body: "The request is validated, cleaned, and placed on the live map and feed instantly." },
    { n: "03", title: "Claim", body: "A nearby verified volunteer claims the request, so it's no longer duplicated." },
    { n: "04", title: "Resolve", body: "The volunteer marks it resolved, closing the loop for everyone watching." },
  ];
  return (
    <section id="how-it-works" className="max-w-7xl mx-auto px-6 py-20">
      <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-ink mb-12 text-center">How it works.</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
        {steps.map((s, i) => (
          <motion.div
            key={s.n}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.4, delay: i * 0.08 }}
            className="relative"
          >
            <span className="font-mono text-4xl font-bold text-brown-300 block mb-2">{s.n}</span>
            <h3 className="font-display font-bold text-ink mb-1.5">{s.title}</h3>
            <p className="text-sm text-ink-soft leading-relaxed">{s.body}</p>
          </motion.div>
        ))}
      </div>
      <div className="text-center mt-14">
        <Link to="/report" className="btn-primary !px-7 !py-3 !text-base inline-flex">
          Report an Emergency <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  );
}
