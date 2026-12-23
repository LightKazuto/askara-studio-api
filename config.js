import process from "node:process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = __dirname;

// Baca .env sederhana (tanpa dependency)
const envFile = path.join(ROOT, ".env");
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const required = [
  "ADMIN_PASSWORD",
  "JWT_SECRET",
  "DATABASE_URL",
  "CLOUDINARY_CLOUD_NAME",
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET",
];
const missing = required.filter((k) => !process.env[k]);
if (missing.length) {
  console.error(`Isi di file .env dulu (lihat .env.example): ${missing.join(", ")}`);
  process.exit(1);
}

export const config = {
  adminUser: process.env.ADMIN_USER || "admin",
  adminPassword: process.env.ADMIN_PASSWORD,
  jwtSecret: process.env.JWT_SECRET,
  port: Number(process.env.PORT) || 3001,
  databaseUrl: process.env.DATABASE_URL,
  cloudinaryFolder: process.env.CLOUDINARY_FOLDER || "portfolio/projects",
  // Pisahkan dengan koma. Kosong = domain frontend production.
  corsOrigins: (process.env.CORS_ORIGINS || "https://askara-studio-three.vercel.app").split(",").map((s) => s.trim()).filter(Boolean),
};
