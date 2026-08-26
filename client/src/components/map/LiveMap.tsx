import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { RescueRequest } from "../../types";
import UrgencyBadge from "../ui/UrgencyBadge";
import { TYPE_LABEL, timeAgo } from "../../utils/typeIcons";

const URGENCY_HEX: Record<string, string> = {
  critical: "#DC2626",
  high: "#EA580C",
  medium: "#D97706",
  low: "#65A30D",
};

function markerIcon(urgency: string, isNew: boolean) {
  const color = URGENCY_HEX[urgency] || "#64748B";
  return L.divIcon({
    className: "",
    html: `<div style="position:relative;width:18px;height:18px;">
      ${isNew ? `<span style="position:absolute;inset:0;border-radius:9999px;background:${color};opacity:0.4;animation:ping 1.6s cubic-bezier(0,0,0.2,1) infinite;"></span>` : ""}
      <span style="position:absolute;inset:0;border-radius:9999px;background:${color};border:2px solid white;box-shadow:0 1px 3px rgba(0,0,0,0.3);"></span>
    </div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });
}

function FitBounds({ requests }: { requests: RescueRequest[] }) {
  const map = useMap();
  useEffect(() => {
    const pts = requests.filter((r) => r.latitude != null && r.longitude != null).map((r) => [r.latitude!, r.longitude!] as [number, number]);
    if (pts.length > 0) {
      try {
        map.fitBounds(pts, { padding: [40, 40], maxZoom: 14 });
      } catch {
        /* ignore invalid bounds */
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requests.length]);
  return null;
}

export default function LiveMap({ requests, myLocation }: { requests: RescueRequest[]; myLocation?: { lat: number; lng: number } | null }) {
  const center: [number, number] = myLocation
    ? [myLocation.lat, myLocation.lng]
    : requests.find((r) => r.latitude != null)
    ? [requests.find((r) => r.latitude != null)!.latitude!, requests.find((r) => r.latitude != null)!.longitude!]
    : [13.0827, 80.2707];

  return (
    <div className="h-full w-full rounded-2xl overflow-hidden border border-border relative">
      <MapContainer center={center} zoom={13} scrollWheelZoom className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds requests={requests} />
        {requests
          .filter((r) => r.latitude != null && r.longitude != null)
          .map((r) => (
            <Marker key={r.id} position={[r.latitude!, r.longitude!]} icon={markerIcon(r.urgency, r.status === "open" && r.urgency === "critical")}>
              <Popup minWidth={220}>
                {/* Popup content is plain React text -- same XSS-safe
                    rendering path as the feed cards (Section 22). */}
                <div className="space-y-1.5">
                  <UrgencyBadge urgency={r.urgency} size="sm" />
                  <p className="text-sm font-semibold text-ink leading-snug">"{r.description}"</p>
                  <p className="text-xs text-ink-soft">{r.locationText} · {timeAgo(r.createdAt)}</p>
                  <p className="text-xs text-ink-soft">{TYPE_LABEL[r.type]} · {r.peopleCount} people</p>
                  <Link to={`/requests/${r.id}`} className="text-xs font-bold text-accent hover:underline block pt-1">
                    View details →
                  </Link>
                </div>
              </Popup>
            </Marker>
          ))}
        {myLocation && (
          <Marker position={[myLocation.lat, myLocation.lng]} icon={L.divIcon({
            className: "",
            html: `<div style="width:14px;height:14px;border-radius:9999px;background:#0891B2;border:3px solid white;box-shadow:0 1px 4px rgba(0,0,0,0.4);"></div>`,
            iconSize: [14, 14],
            iconAnchor: [7, 7],
          })}>
            <Popup>You are here</Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
}
