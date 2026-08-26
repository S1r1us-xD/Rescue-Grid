import { Link } from "react-router-dom";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="bg-ink text-cream-100 mt-20">
      <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <div className="flex items-center gap-2 font-display font-extrabold text-lg text-white mb-2">
            <Logo />
            RescueGrid
          </div>
          <p className="text-sm text-cream-200/70">"Every flood report, in one place, in real time."</p>
        </div>

        <div className="flex flex-col gap-2 text-sm">
          <Link to="/how-it-works" className="text-cream-200/80 hover:text-white">How It Works</Link>
          <Link to="/security" className="text-cream-200/80 hover:text-white">Security</Link>
          <Link to="/privacy" className="text-cream-200/80 hover:text-white">Privacy</Link>
          <Link to="/resources" className="text-cream-200/80 hover:text-white">Volunteer Guide</Link>
        </div>

        <div className="text-sm text-cream-200/70 leading-relaxed">
          RescueGrid is a community coordination tool and is not a replacement for official emergency
          services. In a life-threatening emergency, always contact local emergency services directly.
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-cream-200/50">
        © {new Date().getFullYear()} RescueGrid — a civic-response coordination project.
      </div>
    </footer>
  );
}
