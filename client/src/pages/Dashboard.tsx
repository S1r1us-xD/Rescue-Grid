import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Rss, Map as MapIcon, SlidersHorizontal, Wifi, WifiOff } from "lucide-react";
import AppShell from "../components/layout/AppShell";
import RequestCard from "../components/feed/RequestCard";
import FilterChip from "../components/ui/FilterChip";
import StatCard from "../components/ui/StatCard";
import EmptyState from "../components/ui/EmptyState";
import { FeedSkeleton } from "../components/ui/SkeletonLoader";
import ToastStack, { ToastItem } from "../components/ui/Toast";
import LiveMap from "../components/map/LiveMap";
import { useLiveRequests, useRequestNewToast } from "../hooks/useLiveRequests";
import { Urgency, RequestType, RequestStatus } from "../types";

const URGENCIES: Urgency[] = ["critical", "high", "medium", "low"];
const TYPES: RequestType[] = ["rescue", "medical", "food", "water", "shelter", "other"];
const STATUSES: RequestStatus[] = ["open", "claimed", "resolved"];

export default function Dashboard() {
  const [params, setParams] = useSearchParams();
  const view = (params.get("view") as "feed" | "map") || "feed";
  const [urgency, setUrgency] = useState<Urgency | undefined>();
  const [type, setType] = useState<RequestType | undefined>();
  const [status, setStatus] = useState<RequestStatus | undefined>();
  const [search, setSearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const filters = useMemo(
    () => ({ urgency, type, status, search: search || undefined, page: 1, limit: 50 }),
    [urgency, type, status, search]
  );

  const { data, isLoading, connected } = useLiveRequests(filters);
  const requests = data?.requests || [];

  useRequestNewToast((req) => {
    if (req.urgency === "critical") {
      setToasts((t) => [...t, { id: req.id + Date.now(), title: "New critical request", body: req.locationText }]);
    }
  });

  const critical = requests.filter((r) => r.urgency === "critical" && r.status !== "resolved").length;
  const resolvedToday = requests.filter((r) => r.status === "resolved").length;

  function setView(v: "feed" | "map") {
    setParams((p) => {
      p.set("view", v);
      return p;
    });
  }

  return (
    <AppShell hideFooter>
      <ToastStack toasts={toasts} onDismiss={(id) => setToasts((t) => t.filter((x) => x.id !== id))} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <div>
            <h1 className="font-display font-extrabold text-xl text-ink">Live Dashboard</h1>
            <p className="text-xs text-ink-soft inline-flex items-center gap-1.5 mt-0.5">
              {connected ? <Wifi size={12} className="text-status-resolved" /> : <WifiOff size={12} className="text-ink-soft" />}
              {connected ? "Live — connected" : "Reconnecting..."}
            </p>
          </div>
          <div className="flex items-center gap-2 lg:hidden">
            <button onClick={() => setView("feed")} className={`p-2 rounded-lg border ${view === "feed" ? "bg-ink text-white border-ink" : "border-border text-ink-soft"}`}><Rss size={16} /></button>
            <button onClick={() => setView("map")} className={`p-2 rounded-lg border ${view === "map" ? "bg-ink text-white border-ink" : "border-border text-ink-soft"}`}><MapIcon size={16} /></button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
          <StatCard label="Active Requests" value={requests.filter((r) => r.status !== "resolved" && r.status !== "duplicate").length} tone="brown" />
          <StatCard label="Critical" value={critical} tone="critical" />
          <StatCard label="Resolved" value={resolvedToday} />
          <StatCard label="Showing" value={requests.length} />
        </div>

        <button onClick={() => setShowFilters(!showFilters)} className="lg:hidden btn-ghost !text-xs mb-3">
          <SlidersHorizontal size={13} /> Filters
        </button>

        <div className={`${showFilters ? "block" : "hidden"} lg:block mb-5`}>
          <div className="flex flex-wrap gap-2 mb-2">
            <span className="text-[11px] font-bold uppercase text-ink-soft mr-1 self-center">Urgency:</span>
            {URGENCIES.map((u) => (
              <FilterChip key={u} label={u} active={urgency === u} onClick={() => setUrgency(urgency === u ? undefined : u)} />
            ))}
          </div>
          <div className="flex flex-wrap gap-2 mb-2">
            <span className="text-[11px] font-bold uppercase text-ink-soft mr-1 self-center">Type:</span>
            {TYPES.map((t) => (
              <FilterChip key={t} label={t} active={type === t} onClick={() => setType(type === t ? undefined : t)} />
            ))}
          </div>
          <div className="flex flex-wrap gap-2 mb-3">
            <span className="text-[11px] font-bold uppercase text-ink-soft mr-1 self-center">Status:</span>
            {STATUSES.map((s) => (
              <FilterChip key={s} label={s.replace("_", " ")} active={status === s} onClick={() => setStatus(status === s ? undefined : s)} />
            ))}
          </div>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by area or landmark..."
            className="input max-w-sm"
          />
        </div>

        <div className="grid lg:grid-cols-[2fr_3fr] gap-6">
          <div className={`${view === "feed" ? "block" : "hidden"} lg:block space-y-3 lg:max-h-[calc(100vh-320px)] lg:overflow-y-auto lg:pr-1`}>
            {isLoading ? (
              <FeedSkeleton />
            ) : requests.length === 0 ? (
              <EmptyState
                icon={<Rss size={32} />}
                title="No open requests in this area right now."
                subtitle="That's good news. Check back, or expand your filters."
              />
            ) : (
              requests.map((r) => <RequestCard key={r.id} request={r} />)
            )}
          </div>

          <div className={`${view === "map" ? "block" : "hidden"} lg:block h-[400px] lg:h-[calc(100vh-320px)]`}>
            <LiveMap requests={requests} />
          </div>
        </div>
      </div>
    </AppShell>
  );
}
