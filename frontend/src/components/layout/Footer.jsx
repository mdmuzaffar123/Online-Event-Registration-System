import { Link } from "react-router-dom";
import { CalendarDays, Globe, Share2, AtSign, Rss, Mail } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div>
          <Link to="/" className="flex items-center gap-2 text-lg font-bold text-slate-800 dark:text-white">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-600 text-white">
              <CalendarDays className="h-5 w-5" />
            </span>
            Event<span className="text-brand-600">Hub</span>
          </Link>
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
            Discover events. Connect. Participate. Your campus events, all in one place.
          </p>
          <div className="mt-4 flex gap-3 text-slate-400">
            {[Globe, Share2, AtSign, Rss].map((Icon, i) => (
              <a key={i} href="#" className="hover:text-brand-600" aria-label="social">
                <Icon className="h-5 w-5" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Explore</h4>
          <ul className="mt-3 space-y-2 text-sm text-slate-500 dark:text-slate-400">
            <li><Link to="/events" className="hover:text-brand-600">All Events</Link></li>
            <li><Link to="/about" className="hover:text-brand-600">About Us</Link></li>
            <li><Link to="/contact" className="hover:text-brand-600">Contact</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Account</h4>
          <ul className="mt-3 space-y-2 text-sm text-slate-500 dark:text-slate-400">
            <li><Link to="/login" className="hover:text-brand-600">Login</Link></li>
            <li><Link to="/register" className="hover:text-brand-600">Register</Link></li>
            <li><Link to="/dashboard" className="hover:text-brand-600">Dashboard</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Contact</h4>
          <ul className="mt-3 space-y-2 text-sm text-slate-500 dark:text-slate-400">
            <li className="flex items-center gap-2"><Mail className="h-4 w-4" /> support@eventhub.dev</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-200 dark:border-slate-800 py-4 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} EventHub — Online Event Registration System. All rights reserved.
      </div>
    </footer>
  );
}
