// Small formatting helpers used across the UI.

export function formatDate(value, opts = {}) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...opts,
  });
}

export function formatDateTime(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatPrice(price) {
  if (!price || Number(price) === 0) return "Free";
  return `₹${Number(price).toLocaleString("en-IN")}`;
}

export function isRegistrationOpen(event) {
  if (!event) return false;
  if (event.status === "cancelled") return false;
  const now = new Date();
  if (event.registrationStart && new Date(event.registrationStart) > now) return false;
  if (event.registrationDeadline && new Date(event.registrationDeadline) < now) return false;
  if (event.capacity && event.registeredCount >= event.capacity) return false;
  return true;
}

export function seatsLeft(event) {
  if (!event?.capacity) return null;
  return Math.max(event.capacity - (event.registeredCount || 0), 0);
}

export function classNames(...parts) {
  return parts.filter(Boolean).join(" ");
}
