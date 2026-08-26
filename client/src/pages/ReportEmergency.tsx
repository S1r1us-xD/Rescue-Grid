import { useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { LifeBuoy, Stethoscope, UtensilsCrossed, Droplets, Home, HelpCircle, MapPinned, CheckCircle2, ArrowLeft, Sparkles } from "lucide-react";
import AppShell from "../components/layout/AppShell";
import { useAuth } from "../hooks/useAuth";
import { submitReport, parseRelayText } from "../services/requests";
import { RequestType, Urgency } from "../types";

const TYPES: Array<{ id: RequestType; label: string; Icon: any }> = [
  { id: "rescue", label: "Rescue", Icon: LifeBuoy },
  { id: "medical", label: "Medical", Icon: Stethoscope },
  { id: "food", label: "Food", Icon: UtensilsCrossed },
  { id: "water", label: "Water", Icon: Droplets },
  { id: "shelter", label: "Shelter", Icon: Home },
  { id: "other", label: "Other", Icon: HelpCircle },
];
const URGENCIES: Urgency[] = ["critical", "high", "medium", "low"];

export default function ReportEmergency() {
  const { user } = useAuth();
  const [path, setPath] = useState<"direct" | "relay">("direct");
  const [confirmed, setConfirmed] = useState<{ id: string } | null>(null);

  if (confirmed) return <Confirmation id={confirmed.id} onAnother={() => setConfirmed(null)} />;

  return (
    <AppShell>
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="font-display font-extrabold text-2xl text-ink mb-1">Report an Emergency</h1>
        <p className="text-sm text-ink-soft mb-6">
          Every field is validated and safely handled — your report is visible to nearby volunteers instantly.
        </p>

        {user && (
          <div className="flex gap-2 mb-6">
            <button onClick={() => setPath("direct")} className={`flex-1 text-xs font-bold py-2 rounded-lg border ${path === "direct" ? "bg-ink text-white border-ink" : "border-border text-ink-soft"}`}>
              Direct Report
            </button>
            <button onClick={() => setPath("relay")} className={`flex-1 text-xs font-bold py-2 rounded-lg border ${path === "relay" ? "bg-ink text-white border-ink" : "border-border text-ink-soft"}`}>
              Relay from Social Media
            </button>
          </div>
        )}

        {path === "direct" ? <DirectForm onSubmitted={setConfirmed} /> : <RelayForm onSubmitted={setConfirmed} />}
      </div>
    </AppShell>
  );
}

function DirectForm({ onSubmitted }: { onSubmitted: (v: { id: string }) => void }) {
  const [type, setType] = useState<RequestType>("rescue");
  const [urgency, setUrgency] = useState<Urgency>("high");
  const [locationText, setLocationText] = useState("");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [peopleCount, setPeopleCount] = useState(1);
  const [description, setDescription] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const renderedAt = useRef(Date.now());
  const honeypot = useRef("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { request } = await submitReport({
        type,
        urgency,
        description,
        locationText,
        peopleCount,
        contactNumber: contactNumber || undefined,
        latitude: coords?.lat,
        longitude: coords?.lng,
        website: honeypot.current, // honeypot -- always empty for real users
        formRenderedAt: renderedAt.current,
      });
      onSubmitted({ id: request.id });
    } catch (err: any) {
      setError(err?.response?.data?.error || "That didn't go through. Please try again — your report matters.");
    } finally {
      setLoading(false);
    }
  }

  function useMyLocation() {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setError("Couldn't get your location. You can still type a landmark.")
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {/* Honeypot field: invisible to real users via CSS, a bot filling
          this in gets silently rejected server-side (Section 5). */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        onChange={(e) => (honeypot.current = e.target.value)}
        className="absolute opacity-0 h-0 w-0 -z-10"
        aria-hidden="true"
      />

      {error && <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm px-3 py-2">{error}</div>}

      <div>
        <label className="block text-xs font-bold uppercase tracking-wide text-ink-soft mb-2">What's needed?</label>
        <div className="grid grid-cols-3 gap-2">
          {TYPES.map(({ id, label, Icon }) => (
            <button type="button" key={id} onClick={() => setType(id)}
              className={`flex flex-col items-center gap-1 py-3 rounded-xl border text-xs font-semibold ${type === id ? "bg-ink text-white border-ink" : "border-border text-ink-soft"}`}>
              <Icon size={18} /> {label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wide text-ink-soft mb-2">How urgent?</label>
        <div className="grid grid-cols-4 gap-2">
          {URGENCIES.map((u) => (
            <button type="button" key={u} onClick={() => setUrgency(u)}
              className={`py-2.5 rounded-xl border text-xs font-bold uppercase ${urgency === u ? urgencyActiveCls(u) : "border-border text-ink-soft"}`}>
              {u}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wide text-ink-soft mb-2">Where? (landmark or pin)</label>
        <div className="flex gap-2">
          <input required maxLength={200} value={locationText} onChange={(e) => setLocationText(e.target.value)} placeholder="e.g. near old bus stand" className="input flex-1" />
          <button type="button" onClick={useMyLocation} className="btn-ghost !px-3 shrink-0" aria-label="Use my location">
            <MapPinned size={16} />
          </button>
        </div>
        {coords && <p className="text-xs text-status-resolved mt-1">Location pin attached ✓</p>}
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wide text-ink-soft mb-2">How many people affected?</label>
        <input type="number" min={1} max={500} required value={peopleCount} onChange={(e) => setPeopleCount(Number(e.target.value))} className="input" />
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wide text-ink-soft mb-2">Tell us what's happening</label>
        <textarea required maxLength={500} rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="input resize-none" placeholder="3 people trapped, water rising fast..." />
        <p className="text-[11px] text-ink-soft text-right mt-1">{description.length} / 500</p>
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wide text-ink-soft mb-2">Contact number (optional)</label>
        <input value={contactNumber} onChange={(e) => setContactNumber(e.target.value)} className="input" placeholder="Only shown to the volunteer who claims this" />
      </div>

      <button type="submit" disabled={loading} className="btn-primary w-full !py-3.5 !text-base">
        {loading ? "Submitting..." : "Submit Report"}
      </button>
    </form>
  );
}

function urgencyActiveCls(u: Urgency) {
  const map: Record<Urgency, string> = {
    critical: "bg-urgency-critical text-white border-urgency-critical",
    high: "bg-urgency-high text-white border-urgency-high",
    medium: "bg-urgency-medium text-white border-urgency-medium",
    low: "bg-urgency-low text-white border-urgency-low",
  };
  return map[u];
}

function RelayForm({ onSubmitted }: { onSubmitted: (v: { id: string }) => void }) {
  const [rawText, setRawText] = useState("");
  const [draft, setDraft] = useState<any | null>(null);
  const [parsing, setParsing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onParse() {
    setError(null);
    setParsing(true);
    try {
      const d = await parseRelayText(rawText);
      setDraft(d);
    } catch (err: any) {
      setError(err?.response?.data?.error || "Couldn't parse that text. Please try again.");
    } finally {
      setParsing(false);
    }
  }

  async function onSubmit() {
    setSubmitting(true);
    setError(null);
    try {
      const { request } = await submitReport({ ...draft, source: "social_relay" });
      onSubmitted({ id: request.id });
    } catch (err: any) {
      setError(err?.response?.data?.error || "That didn't go through. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-5">
      {error && <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm px-3 py-2">{error}</div>}

      <div>
        <label className="block text-xs font-bold uppercase tracking-wide text-ink-soft mb-2">Paste the original post</label>
        <textarea rows={4} maxLength={2000} value={rawText} onChange={(e) => setRawText(e.target.value)} className="input resize-none"
          placeholder="SOS 2 people stuck rooftop near temple road pls help, seen on WhatsApp..." />
      </div>

      {!draft ? (
        <button onClick={onParse} disabled={!rawText.trim() || parsing} className="btn-brown w-full !py-3">
          <Sparkles size={16} /> {parsing ? "Parsing..." : "Parse into structured report"}
        </button>
      ) : (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="card p-4 space-y-3">
          <p className="text-xs font-bold uppercase tracking-wide text-ink-soft">Draft report (edit before submitting)</p>
          <EditableField label="Type" value={draft.type} onChange={(v) => setDraft({ ...draft, type: v })} options={TYPES.map((t) => t.id)} />
          <EditableField label="Urgency" value={draft.urgency} onChange={(v) => setDraft({ ...draft, urgency: v })} options={URGENCIES} />
          <div>
            <label className="text-xs font-semibold text-ink-soft">Location</label>
            <input value={draft.locationText} onChange={(e) => setDraft({ ...draft, locationText: e.target.value })} className="input mt-1" />
          </div>
          <div>
            <label className="text-xs font-semibold text-ink-soft">People</label>
            <input type="number" min={1} max={500} value={draft.peopleCount} onChange={(e) => setDraft({ ...draft, peopleCount: Number(e.target.value) })} className="input mt-1" />
          </div>
          <div>
            <label className="text-xs font-semibold text-ink-soft">Description</label>
            <textarea rows={2} maxLength={500} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} className="input mt-1 resize-none" />
          </div>
          <p className="text-[11px] text-ink-soft">Source: {draft.sourcePlatform} (pasted)</p>
          <div className="flex gap-2 pt-1">
            <button onClick={() => setDraft(null)} className="btn-ghost flex-1">Start over</button>
            <button onClick={onSubmit} disabled={submitting} className="btn-primary flex-1">
              {submitting ? "Submitting..." : "Submit Structured Report"}
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}

function EditableField({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <div>
      <label className="text-xs font-semibold text-ink-soft">{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="input mt-1 capitalize">
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </div>
  );
}

function Confirmation({ id, onAnother }: { id: string; onAnother: () => void }) {
  const navigate = useNavigate();
  return (
    <AppShell>
      <div className="max-w-md mx-auto px-6 py-20 text-center">
        <CheckCircle2 className="mx-auto text-status-resolved mb-4" size={48} />
        <h1 className="font-display font-extrabold text-2xl text-ink mb-2">Your report is now live.</h1>
        <p className="text-sm text-ink-soft mb-1">It's visible to nearby volunteers right now.</p>
        <p className="text-sm text-ink-soft mb-8">You'll see its status update here.</p>

        <div className="rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-sm px-4 py-3 mb-8 text-left">
          If this is a life-threatening emergency, please also contact your local emergency services directly.
          RescueGrid is a volunteer coordination tool, not a replacement for official emergency dispatch.
        </div>

        <div className="flex gap-3">
          <button onClick={() => navigate(`/requests/${id}`)} className="btn-secondary flex-1">View this report</button>
          <button onClick={onAnother} className="btn-ghost flex-1">Report another</button>
        </div>
        <Link to="/" className="text-xs text-ink-soft mt-6 inline-flex items-center gap-1"><ArrowLeft size={12} /> Back home</Link>
      </div>
    </AppShell>
  );
}
