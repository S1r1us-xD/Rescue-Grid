import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, CartesianGrid } from "recharts";
import { Megaphone, Download, ShieldAlert } from "lucide-react";
import { Link } from "react-router-dom";
import AppShell from "../components/layout/AppShell";
import StatCard from "../components/ui/StatCard";
import { fetchOverview, fetchTimeSeries, sendBroadcast, exportUrl } from "../services/coordinator";

const URGENCY_COLORS = ["#DC2626", "#EA580C", "#D97706", "#65A30D"];
const TYPE_COLORS = ["#0891B2", "#8B5E3C", "#2563EB", "#7C3AED", "#16A34A", "#64748B"];

export default function CoordinatorOverview() {
  const queryClient = useQueryClient();
  const { data: overview } = useQuery({ queryKey: ["coord-overview"], queryFn: fetchOverview, refetchInterval: 10000 });
  const { data: series } = useQuery({ queryKey: ["coord-timeseries"], queryFn: fetchTimeSeries, refetchInterval: 30000 });
  const [broadcastMsg, setBroadcastMsg] = useState("");
  const [areaScope, setAreaScope] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  async function onBroadcast(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    try {
      await sendBroadcast(broadcastMsg, areaScope || undefined);
      setBroadcastMsg("");
      setSent(true);
      setTimeout(() => setSent(false), 3000);
    } finally {
      setSending(false);
    }
  }

  const byType = overview?.byType || [];

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
          <h1 className="font-display font-extrabold text-2xl text-ink">Operations Overview</h1>
          <div className="flex gap-2">
            <Link to="/coordinator/moderation" className="btn-ghost !text-xs"><ShieldAlert size={14} /> Moderation Queue</Link>
            <a href={exportUrl("csv")} className="btn-ghost !text-xs"><Download size={14} /> Export CSV</a>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-8">
          <StatCard label="Open" value={overview?.stats.open ?? "—"} />
          <StatCard label="Critical" value={overview?.stats.critical ?? "—"} tone="critical" />
          <StatCard label="Claimed" value={overview?.stats.claimed ?? "—"} />
          <StatCard label="Resolved" value={overview?.stats.resolvedToday ?? "—"} />
          <StatCard label="Volunteers" value={overview?.stats.volunteersOnline ?? "—"} tone="brown" />
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          <div className="card p-5">
            <h3 className="font-display font-bold text-ink mb-4">Requests by Area</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={overview?.byArea || []} layout="vertical" margin={{ left: 8 }}>
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="area" width={130} tick={{ fontSize: 11, fill: "#5B5F73" }} />
                <Tooltip contentStyle={{ borderRadius: 12, borderColor: "#E4E4E9", fontSize: 12 }} />
                <Bar dataKey="count" fill="#8B5E3C" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="card p-5">
            <h3 className="font-display font-bold text-ink mb-4">By Type</h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={byType} dataKey="count" nameKey="type" innerRadius={50} outerRadius={80} paddingAngle={2}>
                  {byType.map((_, i) => (
                    <Cell key={i} fill={TYPE_COLORS[i % TYPE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, borderColor: "#E4E4E9", fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap gap-2 justify-center mt-1">
              {byType.map((t, i) => (
                <span key={t.type} className="inline-flex items-center gap-1 text-[11px] text-ink-soft capitalize">
                  <span className="w-2 h-2 rounded-full" style={{ background: TYPE_COLORS[i % TYPE_COLORS.length] }} /> {t.type}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="card p-5 mb-8">
          <h3 className="font-display font-bold text-ink mb-4">Submissions vs Resolutions (last 24h)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={series || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E4E4E9" />
              <XAxis dataKey="hour" tick={{ fontSize: 10, fill: "#5B5F73" }} interval={2} />
              <YAxis tick={{ fontSize: 10, fill: "#5B5F73" }} allowDecimals={false} />
              <Tooltip contentStyle={{ borderRadius: 12, borderColor: "#E4E4E9", fontSize: 12 }} />
              <Line type="monotone" dataKey="submitted" stroke="#DC2626" strokeWidth={2} dot={false} name="Submitted" />
              <Line type="monotone" dataKey="resolved" stroke="#16A34A" strokeWidth={2} dot={false} name="Resolved" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h3 className="font-display font-bold text-ink mb-3 flex items-center gap-2"><Megaphone size={18} /> Broadcast Alert to Volunteers</h3>
          {sent && <p className="text-sm text-status-resolved mb-2">Broadcast sent.</p>}
          <form onSubmit={onBroadcast} className="space-y-2">
            <textarea required maxLength={500} rows={2} value={broadcastMsg} onChange={(e) => setBroadcastMsg(e.target.value)} className="input resize-none" placeholder="e.g. Ward 12 water levels rising — prioritize rooftop rescues." />
            <input value={areaScope} onChange={(e) => setAreaScope(e.target.value)} className="input" placeholder="Area scope (optional)" />
            <button type="submit" disabled={sending} className="btn-secondary">{sending ? "Sending..." : "Send Broadcast"}</button>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
