export type RequestType = "rescue" | "medical" | "food" | "water" | "shelter" | "other";
export type Urgency = "low" | "medium" | "high" | "critical";
export type RequestStatus = "open" | "claimed" | "en_route" | "resolved" | "duplicate" | "cannot_verify";
export type UserRole = "reporter" | "volunteer" | "coordinator";

export interface RescueRequest {
  id: string;
  type: RequestType;
  urgency: Urgency;
  description: string;
  locationText: string;
  latitude: number | null;
  longitude: number | null;
  peopleCount: number;
  contactNumber: string | null;
  status: RequestStatus;
  source: "direct" | "social_relay";
  sourcePlatform: string | null;
  linkedRequestId: string | null;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
  lastActivityAt: string;
  claimedBy: string | null;
  commentCount: number;
  distanceKm?: number | null;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  trustLevel: "new_volunteer" | "verified";
  areasCovered: string[];
  canHelpWith: string[];
  hasVehicle: boolean;
  restricted: boolean;
  createdAt: string;
}

export interface Comment {
  id: string;
  content: string;
  author: string;
  createdAt: string;
}

export interface ActivityLogEntry {
  id: string;
  oldStatus: string;
  newStatus: string;
  changedBy: string;
  createdAt: string;
}
