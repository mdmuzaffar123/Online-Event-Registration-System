import { Link } from "react-router-dom";
import { CalendarDays } from "lucide-react";

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-slate-950">
      {/* Brand side */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-accent-600 p-12 text-white lg:flex">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 30% 20%, white 1px, transparent 1px)", backgroundSize: "28px 28px" }} />
        <Link to="/" className="relative flex items-center gap-2 text-xl font-bold">
          <span className="grid h-10 w-10 place-items-center rounded-lg bg-white/20">
            <CalendarDays className="h-6 w-6" />
          </span>
          EventHub
        </Link>
        <div className="relative">
          <h2 className="text-3xl font-bold leading-tight">Discover Events.<br />Connect. Participate.</h2>
          <p className="mt-4 max-w-sm text-brand-100">
            Join thousands of students registering for the best campus events — all in one place.
          </p>
        </div>
        <p className="relative text-sm text-brand-200">© {new Date().getFullYear()} EventHub</p>
      </div>

      {/* Form side */}
      <div className="flex w-full items-center justify-center p-6 lg:w-1/2">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-8 flex items-center justify-center gap-2 text-lg font-bold text-slate-800 dark:text-white lg:hidden">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-600 text-white">
              <CalendarDays className="h-5 w-5" />
            </span>
            EventHub
          </Link>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>}
          <div className="mt-6">{children}</div>
          {footer && <div className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
