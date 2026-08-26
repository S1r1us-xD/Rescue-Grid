import { useState } from "react";
import AppShell from "../components/layout/AppShell";
import { useAuth } from "../hooks/useAuth";
import { updateProfile } from "../services/auth";
import { Trash2 } from "lucide-react";

export default function Profile() {
  const { user, refresh } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [saved, setSaved] = useState(false);

  if (!user) {
    return (
      <AppShell>
        <div className="max-w-md mx-auto px-6 py-20 text-center text-ink-soft">
          Please <a href="/login" className="text-accent font-semibold hover:underline">log in</a> to view your profile.
        </div>
      </AppShell>
    );
  }

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    await updateProfile({ name, phone } as any);
    await refresh();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <AppShell>
      <div className="max-w-md mx-auto px-4 sm:px-6 py-10">
        <h1 className="font-display font-extrabold text-2xl text-ink mb-6">Profile</h1>

        <form onSubmit={onSave} className="space-y-4 mb-10">
          <Field label="Name"><input value={name} onChange={(e) => setName(e.target.value)} className="input" /></Field>
          <Field label="Email"><input value={user.email} disabled className="input opacity-60" /></Field>
          <Field label="Phone (kept private, only for coordinators to reach you)">
            <input value={phone} onChange={(e) => setPhone(e.target.value)} className="input" />
          </Field>
          <Field label="Volunteer since"><input disabled value={new Date(user.createdAt).toLocaleDateString()} className="input opacity-60" /></Field>
          <Field label="Areas you can help in"><input disabled value={user.areasCovered.join(", ") || "—"} className="input opacity-60" /></Field>
          {saved && <p className="text-sm text-status-resolved">Saved ✓</p>}
          <button type="submit" className="btn-primary">Save Changes</button>
        </form>

        <div className="card p-5 border-red-200 bg-red-50/40">
          <h2 className="font-display font-bold text-ink mb-1 flex items-center gap-2"><Trash2 size={16} /> Delete My Data</h2>
          <p className="text-sm text-ink-soft mb-3">This removes your account and personal details. Reports you've submitted remain in the audit trail, de-identified, for accountability during active incidents.</p>
          <button className="btn-ghost !text-xs !border-red-300 !text-red-700">Request Deletion</button>
        </div>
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
