const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const PORT = Number(process.env.PORT || 8080);
const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, "data");
const DB_PATH = path.join(DATA_DIR, "db.json");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".md": "text/markdown; charset=utf-8"
};

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const derived = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function verifyPassword(password, stored) {
  const [salt, expectedHex] = String(stored || "").split(":");
  if (!salt || !expectedHex) return false;
  const actual = crypto.scryptSync(String(password), salt, 64);
  const expected = Buffer.from(expectedHex, "hex");
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

function ensureDb() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  let db = { users: [], sessions: {} };
  if (fs.existsSync(DB_PATH)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(DB_PATH, "utf8"));
      if (parsed && Array.isArray(parsed.users)) {
        db = {
          users: parsed.users,
          sessions: parsed.sessions && typeof parsed.sessions === "object" ? parsed.sessions : {}
        };
      }
    } catch {}
  }

  // Ensure built-in admin account ("admin" / "admin123") exists
  const hasAdmin = db.users.some((u) => u.username.toLowerCase() === "admin");
  if (!hasAdmin) {
    db.users.unshift({
      id: "admin-1",
      username: "admin",
      passwordHash: hashPassword("admin123"),
      role: "admin",
      photo: "",
      createdAt: new Date().toISOString(),
      history: []
    });
    saveDb(db);
  }
  return db;
}

function saveDb(db) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = DB_PATH + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tmp, DB_PATH);
}

function sanitizeUser(u) {
  return {
    id: u.id,
    username: u.username,
    role: u.role || "user",
    photo: u.photo || "",
    createdAt: u.createdAt,
    history: Array.isArray(u.history) ? u.history : []
  };
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  res.end(body);
}

function readBody(req, maxBytes = 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8");
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

function getBearerToken(req) {
  const auth = req.headers.authorization || "";
  if (auth.startsWith("Bearer ")) return auth.slice(7).trim();
  return "";
}

function getSessionUser(req, db) {
  const token = getBearerToken(req);
  if (!token) return null;
  const userId = db.sessions[token];
  if (!userId) return null;
  return db.users.find((u) => u.id === userId) || null;
}

async function handleApi(req, res, urlObj) {
  const pathname = urlObj.pathname;
  const db = ensureDb();

  if (req.method === "GET" && pathname === "/api/health") {
    return sendJson(res, 200, { ok: true, serverDb: true });
  }

  if (req.method === "POST" && pathname === "/api/auth/signup") {
    const body = await readBody(req);
    const username = String(body.username || "").trim();
    const password = String(body.password || "");
    const photo = typeof body.photo === "string" && body.photo.startsWith("data:image/") ? body.photo.slice(0, 450000) : "";

    if (username.length < 2 || username.length > 32) {
      return sendJson(res, 400, { error: "Username must be 2–32 characters." });
    }
    if (password.length < 4) {
      return sendJson(res, 400, { error: "Password must be at least 4 characters." });
    }
    if (db.users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
      return sendJson(res, 409, { error: "Username already exists." });
    }

    const user = {
      id: "u-" + crypto.randomUUID(),
      username,
      passwordHash: hashPassword(password),
      role: "user",
      photo,
      createdAt: new Date().toISOString(),
      history: []
    };
    db.users.push(user);
    const token = crypto.randomBytes(24).toString("hex");
    db.sessions[token] = user.id;
    saveDb(db);
    return sendJson(res, 201, { token, user: sanitizeUser(user) });
  }

  if (req.method === "POST" && pathname === "/api/auth/login") {
    const body = await readBody(req);
    const username = String(body.username || "").trim();
    const password = String(body.password || "");
    const user = db.users.find((u) => u.username.toLowerCase() === username.toLowerCase());
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return sendJson(res, 401, { error: "Invalid username or password." });
    }
    const token = crypto.randomBytes(24).toString("hex");
    db.sessions[token] = user.id;
    saveDb(db);
    return sendJson(res, 200, { token, user: sanitizeUser(user) });
  }

  if (req.method === "POST" && pathname === "/api/auth/logout") {
    const token = getBearerToken(req);
    if (token && db.sessions[token]) {
      delete db.sessions[token];
      saveDb(db);
    }
    return sendJson(res, 200, { ok: true });
  }

  if (req.method === "GET" && pathname === "/api/auth/me") {
    const user = getSessionUser(req, db);
    if (!user) return sendJson(res, 401, { error: "Not signed in." });
    return sendJson(res, 200, { user: sanitizeUser(user) });
  }

  if (req.method === "PUT" && pathname === "/api/profile") {
    const user = getSessionUser(req, db);
    if (!user) return sendJson(res, 401, { error: "Sign in required." });
    const body = await readBody(req);
    const nextUsername = body.username !== undefined ? String(body.username || "").trim() : user.username;
    if (nextUsername.length < 2 || nextUsername.length > 32) {
      return sendJson(res, 400, { error: "Username must be 2–32 characters." });
    }
    if (
      nextUsername.toLowerCase() !== user.username.toLowerCase() &&
      db.users.some((u) => u.id !== user.id && u.username.toLowerCase() === nextUsername.toLowerCase())
    ) {
      return sendJson(res, 409, { error: "Username is already taken." });
    }
    if (user.role === "admin" && nextUsername.toLowerCase() !== "admin") {
      return sendJson(res, 400, { error: "Admin username cannot be renamed." });
    }
    user.username = nextUsername;
    if (typeof body.photo === "string") {
      user.photo = body.photo.startsWith("data:image/") ? body.photo.slice(0, 450000) : "";
    }
    saveDb(db);
    return sendJson(res, 200, { user: sanitizeUser(user) });
  }

  if (req.method === "POST" && pathname === "/api/history") {
    const user = getSessionUser(req, db);
    if (!user) return sendJson(res, 401, { error: "Sign in required." });
    const body = await readBody(req);
    const id = String(body.id || "").trim();
    const type = body.type === "tv" ? "tv" : "movie";
    const title = String(body.title || "").trim();
    if (!id || !title) return sendJson(res, 400, { error: "Missing title or id." });

    const entry = {
      id,
      type,
      title,
      poster_path: String(body.poster_path || ""),
      backdrop_path: String(body.backdrop_path || ""),
      year: String(body.year || ""),
      season: type === "tv" ? Number(body.season || 1) : null,
      episode: type === "tv" ? Number(body.episode || 1) : null,
      episodeName: type === "tv" ? String(body.episodeName || "") : "",
      server: String(body.server || ""),
      viewedAt: body.viewedAt || new Date().toISOString()
    };

    user.history = Array.isArray(user.history) ? user.history : [];
    const matchKey = `${entry.type}:${entry.id}:${entry.season || ""}:${entry.episode || ""}`;
    user.history = [
      entry,
      ...user.history.filter(
        (h) => `${h.type}:${h.id}:${h.season || ""}:${h.episode || ""}` !== matchKey
      )
    ].slice(0, 200);
    saveDb(db);
    return sendJson(res, 200, { history: user.history });
  }

  if (req.method === "DELETE" && pathname === "/api/history") {
    const user = getSessionUser(req, db);
    if (!user) return sendJson(res, 401, { error: "Sign in required." });
    user.history = [];
    saveDb(db);
    return sendJson(res, 200, { ok: true, history: [] });
  }

  if (req.method === "GET" && pathname === "/api/admin/users") {
    const user = getSessionUser(req, db);
    if (!user) return sendJson(res, 401, { error: "Sign in required." });
    if (user.role !== "admin") return sendJson(res, 403, { error: "Admin access required." });
    return sendJson(res, 200, {
      users: db.users.map(sanitizeUser)
    });
  }

  return sendJson(res, 404, { error: "API route not found." });
}

const DISCOVER_ROUTES = [
  "/categories",
  "/platforms",
  "/universes",
  "/studios",
  "/animation",
  "/documentaries",
  "/genres",
  "/international",
  "/classics",
  "/upcoming",
  "/collections",
  "/people",
  "/timelines"
];

function isDiscoverRoute(pathname) {
  return DISCOVER_ROUTES.some((prefix) => pathname === prefix || pathname.startsWith(prefix + "/"));
}

function serveStatic(req, res, urlObj) {
  let reqPath = decodeURIComponent(urlObj.pathname);
  if (reqPath === "/") reqPath = "/index.html";
  if (isDiscoverRoute(reqPath)) reqPath = "/discover.html";
  const safePath = path.normalize(reqPath).replace(/^(\.\.[/\\])+/, "");
  const fullPath = path.join(ROOT, safePath);

  if (!fullPath.startsWith(ROOT) || safePath.startsWith(path.sep + "data") || safePath === "server.js") {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.stat(fullPath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not Found");
      return;
    }
    const ext = path.extname(fullPath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
    fs.createReadStream(fullPath).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  try {
    const urlObj = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    if (urlObj.pathname.startsWith("/api/")) {
      await handleApi(req, res, urlObj);
    } else {
      serveStatic(req, res, urlObj);
    }
  } catch (err) {
    sendJson(res, 500, { error: err?.message || "Server error" });
  }
});

ensureDb();
server.listen(PORT, () => {
  console.log(`Absolute Padam server listening on http://localhost:${PORT}`);
});
