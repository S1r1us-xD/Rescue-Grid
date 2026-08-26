import { NavLink } from "react-router-dom";
import { Rss, Map, Siren, ListChecks, User } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";

export default function MobileNav() {
  const { user } = useAuth();

  const items = [
    { to: "/dashboard?view=feed", label: "Feed", Icon: Rss, match: "/dashboard" },
    { to: "/dashboard?view=map", label: "Map", Icon: Map, match: "/dashboard" },
    { to: "/report", label: "Report", Icon: Siren, match: "/report", primary: true },
    ...(user ? [{ to: "/my-missions", label: "Missions", Icon: ListChecks, match: "/my-missions" }] : []),
    { to: user ? "/profile" : "/login", label: user ? "Profile" : "Log In", Icon: User, match: "/profile" },
  ];

  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-surface-raised border-t border-border pb-[env(safe-area-inset-bottom)]">
      <div className="flex items-center justify-around h-16">
        {items.map(({ to, label, Icon, match, primary }) => (
          <NavLink
            key={label}
            to={to}
            className={({ isActive }) => {
              const active = isActive || window.location.pathname.startsWith(match);
              return `flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold w-full h-full ${
                primary ? "" : active ? "text-accent" : "text-ink-soft"
              }`;
            }}
          >
            {primary ? (
              <span className="bg-urgency-critical text-white rounded-full p-2.5 -mt-6 shadow-raised border-4 border-surface">
                <Icon size={20} />
              </span>
            ) : (
              <Icon size={19} />
            )}
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
