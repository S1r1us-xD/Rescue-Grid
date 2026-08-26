import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Menu, X, LogOut } from "lucide-react";
import Logo from "./Logo";
import { useAuth } from "../../hooks/useAuth";

const links = [
  { to: "/", label: "Home" },
  { to: "/dashboard", label: "Live Dashboard" },
  { to: "/#how-it-works", label: "How It Works" },
  { to: "/security", label: "Security" },
  { to: "/resources", label: "For Volunteers" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 bg-surface/90 backdrop-blur border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-display font-extrabold text-lg text-ink">
          <Logo />
          RescueGrid
        </Link>

        <nav className="hidden lg:flex items-center gap-6">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `text-sm font-semibold transition-colors ${isActive ? "text-accent" : "text-ink-soft hover:text-ink"}`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          {user ? (
            <>
              {user.role === "coordinator" && (
                <Link to="/coordinator/overview" className="text-sm font-semibold text-brown-600 hover:text-brown-700">
                  Coordinator
                </Link>
              )}
              <Link to="/my-missions" className="text-sm font-semibold text-ink-soft hover:text-ink">
                {user.name.split(" ")[0]}
              </Link>
              <button
                onClick={async () => {
                  await logout();
                  navigate("/");
                }}
                className="btn-ghost !px-3 !py-2"
                aria-label="Log out"
              >
                <LogOut size={15} />
              </button>
            </>
          ) : (
            <Link to="/login" className="text-sm font-semibold text-ink-soft hover:text-ink">
              Log In
            </Link>
          )}
          <Link to="/report" className="btn-primary">
            Report an Emergency
          </Link>
        </div>

        <div className="flex lg:hidden items-center gap-2">
          <Link to="/report" className="btn-primary !px-3 !text-xs">
            Report
          </Link>
          <button onClick={() => setOpen(!open)} aria-label="Toggle menu" className="p-2 text-ink">
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden border-t border-border bg-surface-raised px-4 py-3 space-y-1 animate-slide-in">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              onClick={() => setOpen(false)}
              className="block py-2 text-sm font-semibold text-ink-soft"
            >
              {l.label}
            </NavLink>
          ))}
          {user ? (
            <button
              onClick={async () => {
                await logout();
                setOpen(false);
                navigate("/");
              }}
              className="block py-2 text-sm font-semibold text-ink-soft"
            >
              Log Out
            </button>
          ) : (
            <NavLink to="/login" onClick={() => setOpen(false)} className="block py-2 text-sm font-semibold text-ink-soft">
              Log In
            </NavLink>
          )}
        </div>
      )}
    </header>
  );
}
