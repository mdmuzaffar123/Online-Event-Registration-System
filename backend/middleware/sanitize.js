// Lightweight NoSQL-injection guard.
// Removes keys beginning with "$" or containing "." from request payloads,
// mutating objects in place (Express 5 makes req.query read-only, so we only
// clean req.body and req.params, which is where user-controlled objects arrive).
function clean(obj) {
  if (!obj || typeof obj !== "object") return;
  for (const key of Object.keys(obj)) {
    if (key.startsWith("$") || key.includes(".")) {
      delete obj[key];
    } else if (obj[key] && typeof obj[key] === "object") {
      clean(obj[key]);
    }
  }
}

export function sanitize(req, _res, next) {
  clean(req.body);
  clean(req.params);
  next();
}
