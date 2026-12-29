import { Target, Eye, Rocket, Users, CalendarCheck, ShieldCheck } from "lucide-react";
import Button from "../../components/ui/Button.jsx";

const features = [
  { icon: CalendarCheck, title: "Seamless Registration", desc: "A smooth, validated registration flow with instant confirmation." },
  { icon: ShieldCheck, title: "Secure Platform", desc: "JWT authentication, hashed passwords, and role-based access control." },
  { icon: Users, title: "For Everyone", desc: "Built for participants, organizers, and administrators alike." },
];

const team = [
  { name: "Muzaffar Ansari", role: "Full-Stack Developer" },
  { name: "Project Guide", role: "Faculty Mentor" },
  { name: "Team Member", role: "UI/UX & Testing" },
];

export default function About() {
  return (
    <div>
      <section className="bg-gradient-to-br from-brand-700 to-accent-600 py-20 text-center text-white">
        <div className="mx-auto max-w-3xl px-4">
          <h1 className="text-4xl font-bold">About EventHub</h1>
          <p className="mt-4 text-brand-100">
            EventHub is an online event registration platform built to make discovering, registering for,
            and managing campus events effortless for students and organizers.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8">
            <Target className="h-9 w-9 text-brand-600" />
            <h2 className="mt-4 text-xl font-bold text-slate-800 dark:text-white">Our Mission</h2>
            <p className="mt-2 text-slate-600 dark:text-slate-300">
              To connect students with opportunities by providing a single, reliable platform for every
              college event — from hackathons to cultural nights.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8">
            <Eye className="h-9 w-9 text-accent-600" />
            <h2 className="mt-4 text-xl font-bold text-slate-800 dark:text-white">Our Vision</h2>
            <p className="mt-2 text-slate-600 dark:text-slate-300">
              To become the go-to event ecosystem for educational institutions, powered by automation,
              analytics, and a delightful user experience.
            </p>
          </div>
        </div>

        <div className="mt-16">
          <h2 className="text-center text-2xl font-bold text-slate-800 dark:text-white">Platform Objectives</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            {features.map((f) => (
              <div key={f.title} className="text-center">
                <span className="mx-auto grid h-12 w-12 place-items-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-300">
                  <f.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-3 font-semibold text-slate-800 dark:text-white">{f.title}</h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-16">
          <h2 className="text-center text-2xl font-bold text-slate-800 dark:text-white">Meet the Team</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            {team.map((m) => (
              <div key={m.name} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-center">
                <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-accent-600 text-xl font-bold text-white">
                  {m.name.charAt(0)}
                </span>
                <h3 className="mt-3 font-semibold text-slate-800 dark:text-white">{m.name}</h3>
                <p className="text-sm text-slate-400">{m.role}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-16 rounded-2xl bg-gradient-to-r from-brand-700 to-accent-600 p-10 text-center text-white">
          <Rocket className="mx-auto h-10 w-10" />
          <h2 className="mt-3 text-2xl font-bold">Ready to get started?</h2>
          <p className="mt-2 text-brand-100">Join EventHub and never miss an event again.</p>
          <div className="mt-6 flex justify-center gap-3">
            <Button to="/events" className="!bg-white !text-brand-700 hover:!bg-brand-50">Browse Events</Button>
            <Button to="/register" variant="outline" className="!border-white/60 !text-white hover:!bg-white/10">Sign Up</Button>
          </div>
        </div>
      </section>
    </div>
  );
}
