import { config } from "./config.js";
import express from "express";
import multer from "multer";
import jwt from "jsonwebtoken";
import crypto from "node:crypto";
import { initDb, listProjects, getProject, insertProject, updateProject, deleteProject } from "./db.js";
import { uploadImage, removeImage } from "./cloudinary.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => cb(null, /^image\/(png|jpe?g|webp|gif)$/.test(file.mimetype)),
});

const safeEqual = (a, b) => {
  const x = crypto.createHash("sha256").update(String(a)).digest();
  const y = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(x, y);
};

function auth(req, res, next) {
  const token = (req.headers.authorization ?? "").replace(/^Bearer /, "");
  try {
    jwt.verify(token, config.jwtSecret);
    next();
  } catch {
    res.status(401).json({ error: "Belum login" });
  }
}

const clean = (b) => ({
  name: String(b.name ?? "").trim(),
  category: String(b.category ?? "").trim(),
  description: String(b.description ?? "").trim(),
  url: String(b.url ?? "").trim(),
  tags: String(b.tags ?? "").split(",").map((t) => t.trim()).filter(Boolean),
  sort_order: Number(b.sort_order) || 0,
});

// Bungkus handler async supaya error masuk ke error middleware
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const app = express();
app.use(express.json());

// CORS opsional (kalau frontend di-deploy di domain lain)
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && config.corsOrigins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
    if (req.method === "OPTIONS") return res.sendStatus(204);
  }
  next();
});

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.post("/api/login", (req, res) => {
  const { username, password } = req.body ?? {};
  if (safeEqual(username, config.adminUser) && safeEqual(password, config.adminPassword)) {
    return res.json({ token: jwt.sign({ admin: true }, config.jwtSecret, { expiresIn: "7d" }) });
  }
  res.status(401).json({ error: "Username atau password salah" });
});

app.get("/api/projects", wrap(async (_req, res) => res.json(await listProjects())));

app.post(
  "/api/projects",
  auth,
  upload.single("image"),
  wrap(async (req, res) => {
    const data = clean(req.body);
    if (!data.name) return res.status(400).json({ error: "Nama wajib diisi" });
    const img = req.file ? await uploadImage(req.file.buffer) : { url: "", publicId: "" };
    const row = await insertProject({ ...data, image_url: img.url, image_public_id: img.publicId });
    res.status(201).json(row);
  }),
);

app.put(
  "/api/projects/:id",
  auth,
  upload.single("image"),
  wrap(async (req, res) => {
    const old = await getProject(req.params.id);
    if (!old) return res.status(404).json({ error: "Tidak ditemukan" });
    const data = clean(req.body);
    if (!data.name) return res.status(400).json({ error: "Nama wajib diisi" });
    let img = { url: old.image_url, publicId: old.image_public_id };
    if (req.file) img = await uploadImage(req.file.buffer);
    const row = await updateProject(old.id, { ...data, image_url: img.url, image_public_id: img.publicId });
    if (req.file) await removeImage(old.image_public_id);
    res.json(row);
  }),
);

app.delete(
  "/api/projects/:id",
  auth,
  wrap(async (req, res) => {
    const old = await getProject(req.params.id);
    if (!old) return res.status(404).json({ error: "Tidak ditemukan" });
    await deleteProject(old.id);
    await removeImage(old.image_public_id);
    res.json({ ok: true });
  }),
);

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err);
  const isUser = err instanceof multer.MulterError;
  res.status(isUser ? 400 : 500).json({ error: isUser ? err.message : "Terjadi kesalahan server" });
});

await initDb();
app.listen(config.port, () => console.log(`Server jalan di http://localhost:${config.port}`));
