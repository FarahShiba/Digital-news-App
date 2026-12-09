const { createHash, timingSafeEqual } = require("node:crypto");

function hasAdminAccess(req) {
  const password = process.env.NEWS_ADMIN_PASSWORD;
  const header = req.headers.authorization || "";
  if (!password || !header.startsWith("Basic ")) return false;

  const supplied = Buffer.from(header.slice(6), "base64");
  const digest = (value) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(supplied), digest("admin:" + password));
}

function requireAdmin(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  if (!process.env.NEWS_ADMIN_PASSWORD) {
    res.statusCode = 503;
    return false;
  }
  if (!hasAdminAccess(req)) {
    res.statusCode = 401;
    res.setHeader("WWW-Authenticate", 'Basic realm="News administration", charset="UTF-8"');
    return false;
  }
  return true;
}

function allowAdminRequest(req, res) {
  if (!requireAdmin(req, res)) {
    res.json({ success: false, error: "Administrator access required" });
    return false;
  }
  if (["POST", "PUT", "DELETE"].includes(req.method)) {
    // Browsers supply Origin or Fetch Metadata even when reusing HTTP credentials.
    const origin = req.headers.origin;
    const site = req.headers["sec-fetch-site"];
    let sameOrigin = true;
    if (origin) {
      try {
        const url = new URL(origin);
        const protocol = req.headers["x-forwarded-proto"] || (req.socket.encrypted ? "https" : "http");
        sameOrigin = url.origin === protocol + "://" + req.headers.host;
      } catch {
        sameOrigin = false;
      }
    }
    if (!sameOrigin || (site && site !== "same-origin" && site !== "none")) {
      res.status(403).json({ success: false, error: "Request origin is not allowed" });
      return false;
    }
  }
  return true;
}

module.exports = { requireAdmin, allowAdminRequest };
