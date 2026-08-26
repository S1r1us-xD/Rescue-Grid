import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchRequests, RequestFilters } from "../services/requests";
import { getSocket } from "../services/realtime";
import { RescueRequest } from "../types";

/**
 * Section 20 & 47: Socket.IO events update the TanStack Query cache
 * directly rather than maintaining a second, parallel copy of the same
 * data -- this is what keeps the feed and the map from ever showing
 * inconsistent information. On reconnect, we request a fresh snapshot
 * rather than trusting that no events were missed while disconnected.
 * Falls back to a 15s poll if the socket never connects (weak-signal
 * volunteers in the field).
 */
export function useLiveRequests(filters: RequestFilters) {
  const queryClient = useQueryClient();
  const queryKey = ["requests", filters];
  const [connected, setConnected] = useState(false);

  const query = useQuery({
    queryKey,
    queryFn: () => fetchRequests(filters),
    refetchInterval: connected ? false : 15000,
    staleTime: 5000,
  });

  useEffect(() => {
    const socket = getSocket();

    function requestSnapshot() {
      socket.emit("request:snapshot");
    }

    function onConnect() {
      setConnected(true);
      requestSnapshot();
    }
    function onDisconnect() {
      setConnected(false);
    }
    function invalidate() {
      queryClient.invalidateQueries({ queryKey: ["requests"] });
    }

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("request:new", invalidate);
    socket.on("request:updated", invalidate);
    socket.on("request:claimed", invalidate);

    if (socket.connected) onConnect();

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("request:new", invalidate);
      socket.off("request:updated", invalidate);
      socket.off("request:claimed", invalidate);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { ...query, connected };
}

export function useRequestNewToast(onNew: (req: RescueRequest) => void) {
  useEffect(() => {
    const socket = getSocket();
    socket.on("request:new", onNew);
    return () => {
      socket.off("request:new", onNew);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
