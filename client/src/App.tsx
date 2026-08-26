import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ReactElement } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider, useAuth } from "./hooks/useAuth";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import ReportEmergency from "./pages/ReportEmergency";
import RequestDetail from "./pages/RequestDetail";
import MyMissions from "./pages/MyMissions";
import CoordinatorOverview from "./pages/CoordinatorOverview";
import ModerationQueue from "./pages/ModerationQueue";
import Security from "./pages/Security";
import Resources from "./pages/Resources";
import Profile from "./pages/Profile";
import Privacy from "./pages/Privacy";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
});

function RequireRole({ role, children }: { role: "volunteer" | "coordinator"; children: ReactElement }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (role === "coordinator" && user.role !== "coordinator") return <Navigate to="/dashboard" replace />;
  return children;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/report" element={<ReportEmergency />} />
            <Route path="/requests/:id" element={<RequestDetail />} />
            <Route path="/security" element={<Security />} />
            <Route path="/resources" element={<Resources />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route
              path="/my-missions"
              element={
                <RequireRole role="volunteer">
                  <MyMissions />
                </RequireRole>
              }
            />
            <Route path="/profile" element={<Profile />} />
            <Route
              path="/coordinator/overview"
              element={
                <RequireRole role="coordinator">
                  <CoordinatorOverview />
                </RequireRole>
              }
            />
            <Route
              path="/coordinator/moderation"
              element={
                <RequireRole role="coordinator">
                  <ModerationQueue />
                </RequireRole>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
