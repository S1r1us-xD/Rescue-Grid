import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ShieldAlert, Copy } from "lucide-react";
import AppShell from "../components/layout/AppShell";
import EmptyState from "../components/ui/EmptyState";
import { fetchModerationQueue, applyModerationAction } from "../services/coordinator";
import { timeAgo } from "../utils/typeIcons";

export default function ModerationQueue() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["moderation-queue"], queryFn: fetchModerationQueue, refetchInterval: 10000 });
  const [busyId, setBusyId] = useState<string | null>(null);

  async function act(id: string, action: string) {
    setBusyId(id);
    try {
      await applyModerationAction(id, action);
      queryClient.invalidateQueries({ queryKey: ["moderation-queue"] });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <AppShell>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <h1 className="font-display font-extrabold text-2xl text-ink mb-1 flex items-center gap-2">
          <ShieldAlert size={22} /> Moderation Queue
        </h1>
        <p className="text-sm text-ink-soft mb-6">Review flagged content without digging through the live feed.</p>

        <h2 className="font-display font-bold text-ink mb-3">Flagged as spam / unverifiable ({data?.flaggedSpam.length ?? 0})</h2>
        <div className="space-y-3 mb-8">
          {isLoading ? null : data?.flaggedSpam.length === 0 ? (
            <EmptyState title="Nothing flagged right now" />
          ) : (
            data?.flaggedSpam.map((r: any) => (
              <div key={r.id} className="card p-4">
                <p className="text-sm font-semibold text-ink">"{r.description}"</p>
                <p className="text-xs text-ink-soft mt-1">
                  {r.locationText || "No location provided"} · {r.peopleCount} people · {timeAgo(r.createdAt)}
                </p>
                <div className="flex gap-2 mt-3">
                  <button onClick={() => act(r.id, "spam")} disabled={busyId === r.id} className="btn-ghost !text-xs">Mark as Spam</button>
                  <button onClick={() => act(r.id, "verified")} disabled={busyId === r.id} className="btn-ghost !text-xs">Keep as Genuine</button>
                </div>
              </div>
            ))
          )}
        </div>

        <h2 className="font-display font-bold text-ink mb-3 flex items-center gap-2"><Copy size={16} /> Duplicates merged ({data?.duplicates.length ?? 0})</h2>
        <div className="space-y-3">
          {data?.duplicates.length === 0 ? (
            <EmptyState title="No duplicates merged yet" />
          ) : (
            data?.duplicates.map((r: any) => (
              <div key={r.id} className="card p-4 opacity-75">
                <p className="text-sm font-semibold text-ink line-through">"{r.description}"</p>
                <p className="text-xs text-ink-soft mt-1">Linked to {r.linkedRequestId} · {timeAgo(r.updatedAt)}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </AppShell>
  );
}
