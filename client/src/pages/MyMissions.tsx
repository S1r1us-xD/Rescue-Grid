import { useMemo } from "react";
import AppShell from "../components/layout/AppShell";
import RequestCard from "../components/feed/RequestCard";
import EmptyState from "../components/ui/EmptyState";
import { FeedSkeleton } from "../components/ui/SkeletonLoader";
import { useAuth } from "../hooks/useAuth";
import { useLiveRequests } from "../hooks/useLiveRequests";
import { ListChecks } from "lucide-react";

export default function MyMissions() {
  const { user } = useAuth();
  const { data, isLoading } = useLiveRequests({ limit: 100 });
  const requests = data?.requests || [];

  // The API already restricts contact-number/coordinate visibility server
  // side; here we simply group by whether this volunteer is the claimant
  // (shown via claimedBy name match is not reliable client-side, so we
  // rely on status + the fact that claimed requests the API returns
  // "Assigned volunteer" for non-privileged viewers -- for a signed-in
  // claimant it returns their name). We treat "claimed by someone" and
  // status in {claimed, en_route} as this volunteer's active list when
  // claimedBy equals their own name.
  const mine = useMemo(
    () => requests.filter((r) => (r.status === "claimed" || r.status === "en_route") && r.claimedBy === user?.name),
    [requests, user]
  );
  const completedToday = useMemo(
    () => requests.filter((r) => r.status === "resolved" && r.claimedBy === user?.name),
    [requests, user]
  );
  const nearbyOpen = useMemo(() => requests.filter((r) => r.status === "open"), [requests]);

  return (
    <AppShell>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <h1 className="font-display font-extrabold text-2xl text-ink mb-1">Good work today, {user?.name.split(" ")[0]}</h1>
        <p className="text-sm text-ink-soft mb-6">You're helping coordinate real rescue efforts.</p>

        <div className="grid sm:grid-cols-2 gap-6 mb-8">
          <div>
            <h2 className="font-display font-bold text-ink mb-3">Claimed ({mine.length})</h2>
            {isLoading ? <FeedSkeleton count={2} /> : mine.length === 0 ? (
              <EmptyState icon={<ListChecks size={28} />} title="Nothing claimed yet" subtitle="Claim a request from the dashboard to see it here." />
            ) : (
              <div className="space-y-3">{mine.map((r) => <RequestCard key={r.id} request={r} compact />)}</div>
            )}
          </div>
          <div>
            <h2 className="font-display font-bold text-ink mb-3">Completed Today ({completedToday.length})</h2>
            {completedToday.length === 0 ? (
              <EmptyState title="None resolved yet today" />
            ) : (
              <div className="space-y-3">{completedToday.map((r) => <RequestCard key={r.id} request={r} compact />)}</div>
            )}
          </div>
        </div>

        <h2 className="font-display font-bold text-ink mb-3">Nearby Open Requests</h2>
        <div className="space-y-3">
          {nearbyOpen.slice(0, 8).map((r) => <RequestCard key={r.id} request={r} compact />)}
        </div>
      </div>
    </AppShell>
  );
}
