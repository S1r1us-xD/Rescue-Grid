import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { MapPin, Users, Clock, Phone, Flag, Send } from "lucide-react";
import AppShell from "../components/layout/AppShell";
import UrgencyBadge from "../components/ui/UrgencyBadge";
import StatusBadge from "../components/ui/StatusBadge";
import { fetchRequestDetail, claimRequest, updateRequestStatus, postComment } from "../services/requests";
import { useAuth } from "../hooks/useAuth";
import { timeAgo } from "../utils/typeIcons";

export default function RequestDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [comment, setComment] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["request", id],
    queryFn: () => fetchRequestDetail(id!),
    enabled: !!id,
    refetchInterval: 8000,
  });

  if (isLoading || !data) {
    return (
      <AppShell>
        <div className="max-w-3xl mx-auto px-6 py-10 animate-pulse">
          <div className="h-6 w-40 bg-cream-100 rounded mb-4" />
          <div className="h-24 w-full bg-cream-100 rounded" />
        </div>
      </AppShell>
    );
  }

  const { request, activity, comments } = data;
  const isClaimant = !!user; // server enforces the real authorization; UI just offers relevant actions

  async function doClaim() {
    setBusy(true);
    setActionError(null);
    try {
      await claimRequest(id!);
      queryClient.invalidateQueries({ queryKey: ["request", id] });
      queryClient.invalidateQueries({ queryKey: ["requests"] });
    } catch (err: any) {
      setActionError(err?.response?.data?.error || "Couldn't claim this request. It may already be taken.");
    } finally {
      setBusy(false);
    }
  }

  async function doStatus(status: string) {
    setBusy(true);
    setActionError(null);
    try {
      await updateRequestStatus(id!, status);
      queryClient.invalidateQueries({ queryKey: ["request", id] });
      queryClient.invalidateQueries({ queryKey: ["requests"] });
    } catch (err: any) {
      setActionError(err?.response?.data?.error || "Couldn't update status.");
    } finally {
      setBusy(false);
    }
  }

  async function submitComment(e: React.FormEvent) {
    e.preventDefault();
    if (!comment.trim()) return;
    try {
      await postComment(id!, comment);
      setComment("");
      queryClient.invalidateQueries({ queryKey: ["request", id] });
    } catch (err: any) {
      setActionError(err?.response?.data?.error || "Couldn't post that note.");
    }
  }

  return (
    <AppShell>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center gap-2 mb-3">
          <UrgencyBadge urgency={request.urgency} />
          <StatusBadge status={request.status} />
        </div>

        {/* Plain-text rendering only, per Section 23 -- never dangerouslySetInnerHTML. */}
        <h1 className="font-display font-bold text-2xl text-ink leading-snug mb-4">"{request.description}"</h1>

        <div className="card p-5 mb-5 space-y-2.5 text-sm">
          <div className="flex items-center gap-2 text-ink-soft"><MapPin size={15} /> {request.locationText}</div>
          <div className="flex items-center gap-2 text-ink-soft"><Users size={15} /> {request.peopleCount} people affected</div>
          <div className="flex items-center gap-2 text-ink-soft"><Clock size={15} /> Reported {timeAgo(request.createdAt)}</div>
          <div className="flex items-center gap-2 text-ink-soft">
            <Phone size={15} />
            {request.contactNumber
              ? /available to claimed volunteer/.test(request.contactNumber)
                ? "Contact available to claimed volunteer only"
                : `Contact: ${request.contactNumber}`
              : "No contact number provided"}
          </div>
        </div>

        {actionError && <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm px-3 py-2 mb-4">{actionError}</div>}

        {!user ? (
          <div className="rounded-xl bg-cream-100 border border-cream-200 text-sm text-ink-soft px-4 py-3 mb-6">
            <a href="/login" className="text-accent font-semibold hover:underline">Log in as a volunteer</a> to claim or update this request.
          </div>
        ) : (
          <div className="flex flex-wrap gap-2 mb-6">
            {request.status === "open" && (
              <button onClick={doClaim} disabled={busy} className="btn-primary">Claim Request</button>
            )}
            {request.status === "claimed" && (
              <button onClick={() => doStatus("en_route")} disabled={busy} className="btn-secondary">Mark En Route</button>
            )}
            {(request.status === "claimed" || request.status === "en_route") && (
              <button onClick={() => doStatus("resolved")} disabled={busy} className="btn-brown">Mark Resolved</button>
            )}
            {request.status !== "resolved" && request.status !== "duplicate" && (
              <button onClick={() => doStatus("cannot_verify")} disabled={busy} className="btn-ghost">
                <Flag size={14} /> Flag as Duplicate/Unverifiable
              </button>
            )}
          </div>
        )}

        <h2 className="font-display font-bold text-ink mb-3">Activity</h2>
        <div className="space-y-2 mb-8">
          {activity.length === 0 && <p className="text-sm text-ink-soft">Reported {timeAgo(request.createdAt)} — no status changes yet.</p>}
          {activity.map((a) => (
            <div key={a.id} className="text-sm text-ink-soft border-l-2 border-border pl-3">
              <span className="font-semibold text-ink">{a.changedBy}</span> changed status to{" "}
              <span className="font-semibold">{a.newStatus.replace("_", " ")}</span> — {timeAgo(a.createdAt)}
            </div>
          ))}
        </div>

        <h2 className="font-display font-bold text-ink mb-3">Volunteer notes</h2>
        <div className="space-y-3 mb-4">
          {comments.map((c) => (
            <div key={c.id} className="card p-3 text-sm">
              {/* Plain text rendering -- comments are a required XSS-safe surface (Section 3.1). */}
              <p className="text-ink">{c.content}</p>
              <p className="text-[11px] text-ink-soft mt-1">{c.author} · {timeAgo(c.createdAt)}</p>
            </div>
          ))}
        </div>

        {user && (
          <form onSubmit={submitComment} className="flex gap-2">
            <input value={comment} onChange={(e) => setComment(e.target.value)} maxLength={500} placeholder="Add a note for other volunteers..." className="input flex-1" />
            <button type="submit" className="btn-secondary !px-4"><Send size={15} /></button>
          </form>
        )}
      </div>
    </AppShell>
  );
}
