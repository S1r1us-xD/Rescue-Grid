import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Check, X } from "lucide-react";
import AppShell from "../components/layout/AppShell";
import { useAuth } from "../hooks/useAuth";

const AREAS = ["Ward 3", "Ward 7", "Ward 9", "Ward 12"];
const HELP_TYPES = [
  { id: "rescue", label: "Rescue" },
  { id: "medical", label: "Medical" },
  { id: "transport", label: "Transport" },
  { id: "food_water", label: "Food/Water" },
  { id: "shelter", label: "Shelter" },
];

export default function Signup() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirmPassword: "" });
  const [areas, setAreas] = useState<string[]>([]);
  const [helpWith, setHelpWith] = useState<string[]>([]);
  const [hasVehicle, setHasVehicle] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const rules = [
    { label: "At least 8 characters", test: form.password.length >= 8 },
    { label: "Uppercase letter", test: /[A-Z]/.test(form.password) },
    { label: "Lowercase letter", test: /[a-z]/.test(form.password) },
    { label: "Number", test: /[0-9]/.test(form.password) },
  ];

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await register({
        ...form,
        areasCovered: areas,
        canHelpWith: helpWith as any,
        hasVehicle: !!hasVehicle,
      });
      navigate("/dashboard");
    } catch (err: any) {
      const details = err?.response?.data?.details;
      setError(details?.[0]?.message || err?.response?.data?.error || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function toggle(list: string[], setList: (v: string[]) => void, val: string) {
    setList(list.includes(val) ? list.filter((v) => v !== val) : [...list, val]);
  }

  return (
    <AppShell hideFooter>
      <div className="max-w-lg mx-auto px-6 py-14">
        <h1 className="font-display font-extrabold text-2xl text-ink mb-1">Register as a Volunteer</h1>
        <p className="text-sm text-ink-soft mb-6">Reporting an emergency never requires this — this is for people who want to claim and resolve requests.</p>

        {error && <div className="mb-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm px-3 py-2">{error}</div>}

        <form onSubmit={onSubmit} className="space-y-4">
          <Field label="Full name">
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" />
          </Field>
          <Field label="Email">
            <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input" />
          </Field>
          <Field label="Phone">
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input" placeholder="Optional" />
          </Field>
          <Field label="Password">
            <input type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="input" />
            <div className="grid grid-cols-2 gap-1.5 mt-2">
              {rules.map((r) => (
                <span key={r.label} className={`inline-flex items-center gap-1 text-xs ${r.test ? "text-status-resolved" : "text-ink-soft"}`}>
                  {r.test ? <Check size={12} /> : <X size={12} />} {r.label}
                </span>
              ))}
            </div>
          </Field>
          <Field label="Confirm password">
            <input type="password" required value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} className="input" />
          </Field>

          <Field label="Areas you can help in">
            <div className="flex flex-wrap gap-2">
              {AREAS.map((a) => (
                <button type="button" key={a} onClick={() => toggle(areas, setAreas, a)}
                  className={`text-xs font-semibold px-3 py-1.5 rounded-full border ${areas.includes(a) ? "bg-brown-500 text-white border-brown-500" : "border-border text-ink-soft"}`}>
                  {a}
                </button>
              ))}
            </div>
          </Field>

          <Field label="What can you help with?">
            <div className="flex flex-wrap gap-2">
              {HELP_TYPES.map((h) => (
                <button type="button" key={h.id} onClick={() => toggle(helpWith, setHelpWith, h.id)}
                  className={`text-xs font-semibold px-3 py-1.5 rounded-full border ${helpWith.includes(h.id) ? "bg-ink text-white border-ink" : "border-border text-ink-soft"}`}>
                  {h.label}
                </button>
              ))}
            </div>
          </Field>

          <Field label="Do you have a vehicle or boat access?">
            <div className="flex gap-2">
              <button type="button" onClick={() => setHasVehicle(true)} className={`text-xs font-semibold px-4 py-2 rounded-full border ${hasVehicle === true ? "bg-ink text-white border-ink" : "border-border text-ink-soft"}`}>Yes</button>
              <button type="button" onClick={() => setHasVehicle(false)} className={`text-xs font-semibold px-4 py-2 rounded-full border ${hasVehicle === false ? "bg-ink text-white border-ink" : "border-border text-ink-soft"}`}>No</button>
            </div>
          </Field>

          <button type="submit" disabled={loading} className="btn-primary w-full !py-3 mt-2">
            {loading ? "Creating account..." : "Continue"}
          </button>
        </form>

        <p className="text-sm text-ink-soft mt-6 text-center">
          Already have an account? <Link to="/login" className="text-accent font-semibold hover:underline">Log in</Link>
        </p>
      </div>
    </AppShell>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-bold uppercase tracking-wide text-ink-soft mb-1.5">{label}</label>
      {children}
    </div>
  );
}
