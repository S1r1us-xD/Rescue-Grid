import { io, Socket } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:4000";

let socket: Socket | null = null;

/**
 * Section 20: real-time architecture. A single shared socket connection
 * for the whole app. On reconnect, callers should re-request a fresh
 * snapshot rather than trusting local state (events may have been
 * missed while disconnected) -- see useLiveRequests hook.
 */
export function getSocket(): Socket {
  if (!socket) {
    socket = io(SOCKET_URL, {
      withCredentials: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });
  }
  return socket;
}
