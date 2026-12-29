import { Link } from "react-router-dom";
import Button from "../../components/ui/Button.jsx";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 dark:bg-slate-950 px-4 text-center">
      <p className="text-7xl font-black text-brand-600">404</p>
      <h1 className="mt-4 text-2xl font-bold text-slate-800 dark:text-white">Page not found</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <div className="mt-6 flex gap-3">
        <Button to="/">Go Home</Button>
        <Button to="/events" variant="outline">Browse Events</Button>
      </div>
      <Link to="/" className="mt-6 text-sm text-brand-600 hover:underline">← Back to EventHub</Link>
    </div>
  );
}
