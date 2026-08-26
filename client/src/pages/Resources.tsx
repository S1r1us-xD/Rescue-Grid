import AppShell from "../components/layout/AppShell";
import { ShieldCheck, HeartPulse, Backpack, Radio, Copy } from "lucide-react";

const CATEGORIES = [
  { Icon: ShieldCheck, title: "How to Verify a Report Before Acting", read: "3 min read",
    body: "Cross-check the location against known landmarks, look for a plausible contact number, and check whether similar reports have appeared nearby. When in doubt, add a comment asking for more detail rather than dismissing it." },
  { Icon: HeartPulse, title: "Personal Safety During Flood Rescue", read: "4 min read",
    body: "Never enter fast-moving water above knee height. Work in pairs. Carry a phone in a waterproof pouch. Know your own limits before you try to help someone else's." },
  { Icon: Backpack, title: "What to Bring", read: "2 min read",
    body: "Life jacket, rope, torch, first-aid kit, drinking water, phone power bank, and this app open on a charged device." },
  { Icon: Radio, title: "Coordinating with Official Emergency Services", read: "4 min read",
    body: "RescueGrid is a volunteer coordination layer, not a dispatch system. For confirmed life-threatening emergencies, always also contact local emergency services directly — RescueGrid can help you hand off structured, verified information to them." },
  { Icon: Copy, title: "Reporting a Duplicate or False Report", read: "2 min read",
    body: "Use \"Flag as Duplicate\" on the request detail page. A coordinator will review and merge it, preserving both original reports for the audit trail." },
];

export default function Resources() {
  return (
    <AppShell>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="font-display font-extrabold text-2xl text-ink mb-1">Resources & Volunteer Guide</h1>
        <p className="text-sm text-ink-soft mb-8">Practical guidance for helping safely and effectively.</p>

        <div className="space-y-4">
          {CATEGORIES.map(({ Icon, title, read, body }) => (
            <div key={title} className="card p-5">
              <div className="flex items-center gap-2 mb-2">
                <Icon size={18} className="text-brown-600" />
                <h2 className="font-display font-bold text-ink">{title}</h2>
                <span className="text-[11px] text-ink-soft ml-auto">{read}</span>
              </div>
              <p className="text-sm text-ink-soft leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
