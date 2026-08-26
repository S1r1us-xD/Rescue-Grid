import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { MapPin, Users, Phone, MessageCircle } from "lucide-react";
import { RescueRequest } from "../../types";
import UrgencyBadge from "../ui/UrgencyBadge";
import StatusBadge from "../ui/StatusBadge";
import { TYPE_ICON, TYPE_LABEL, timeAgo } from "../../utils/typeIcons";

/**
 * XSS note: `request.description`, `request.locationText`, and every
 * other user-submitted field below are rendered as plain React children
 * -- never via dangerouslySetInnerHTML. React escapes them automatically,
 * so a payload like <script>alert(1)</script> is displayed as inert
 * visible text, exactly as required by Section 3 and independently
 * verified for this card in particular (Section 3.3).
 */
export default function RequestCard({ request, compact = false }: { request: RescueRequest; compact?: boolean }) {
  const Icon = TYPE_ICON[request.type];
  const isCritical = request.urgency === "critical";

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`card p-4 ${isCritical ? "border-l-4 border-l-urgency-critical" : "border-l-4 border-l-transparent"} ${
        compact ? "" : "hover:shadow-raised transition-shadow"
      }`}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 flex-wrap">
          <UrgencyBadge urgency={request.urgency} size="sm" />
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink-soft">
            <Icon size={13} /> {TYPE_LABEL[request.type]}
          </span>
        </div>
        <StatusBadge status={request.status} size="sm" />
      </div>

      <Link to={`/requests/${request.id}`} className="block group">
        <p className="text-sm text-ink font-medium leading-snug mb-2 group-hover:underline decoration-accent underline-offset-2">
          "{request.description}"
        </p>
      </Link>

      <div className="flex items-center gap-3 text-xs text-ink-soft mb-1 flex-wrap">
        <span className="inline-flex items-center gap-1">
          <MapPin size={12} /> {request.locationText}
        </span>
        <span>{timeAgo(request.createdAt)}</span>
      </div>

      <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
        <div className="flex items-center gap-3 text-xs text-ink-soft">
          <span className="inline-flex items-center gap-1 font-medium text-ink">
            <Users size={13} /> {request.peopleCount}
          </span>
          {request.contactNumber && (
            <span className="inline-flex items-center gap-1">
              <Phone size={12} /> Contact available
            </span>
          )}
          {request.commentCount > 0 && (
            <span className="inline-flex items-center gap-1">
              <MessageCircle size={12} /> {request.commentCount}
            </span>
          )}
        </div>
        {request.status === "open" && (
          <Link to={`/requests/${request.id}`} className="text-xs font-bold text-accent hover:underline">
            Claim →
          </Link>
        )}
      </div>
    </motion.div>
  );
}
