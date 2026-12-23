import { Pool, neonConfig } from "@neondatabase/serverless";
import ws from "ws";
import { config } from "./config.js";

// Koneksi lewat WebSocket (port 443), bukan TCP 5432 yang sering diblokir jaringan.
neonConfig.webSocketConstructor = ws;

export const pool = new Pool({ connectionString: config.databaseUrl, max: 5 });

const SCHEMA = `
CREATE TABLE IF NOT EXISTS projects (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name            TEXT NOT NULL,
  category        TEXT NOT NULL DEFAULT '',
  description     TEXT NOT NULL DEFAULT '',
  url             TEXT NOT NULL DEFAULT '',
  tags            TEXT[] NOT NULL DEFAULT '{}',
  sort_order      INTEGER NOT NULL DEFAULT 0,
  image_url       TEXT NOT NULL DEFAULT '',
  image_public_id TEXT NOT NULL DEFAULT '',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
`;

export const initDb = () => pool.query(SCHEMA);

const PUBLIC_COLS = "id, name, category, description, url, tags, sort_order, image_url, created_at";

export const listProjects = async () =>
  (await pool.query(`SELECT ${PUBLIC_COLS} FROM projects ORDER BY sort_order ASC, created_at DESC`)).rows;

export const getProject = async (id) =>
  (await pool.query("SELECT * FROM projects WHERE id = $1", [id])).rows[0];

export const insertProject = async (p) =>
  (
    await pool.query(
      `INSERT INTO projects (name, category, description, url, tags, sort_order, image_url, image_public_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING ${PUBLIC_COLS}`,
      [p.name, p.category, p.description, p.url, p.tags, p.sort_order, p.image_url, p.image_public_id],
    )
  ).rows[0];

export const updateProject = async (id, p) =>
  (
    await pool.query(
      `UPDATE projects SET name=$2, category=$3, description=$4, url=$5, tags=$6,
         sort_order=$7, image_url=$8, image_public_id=$9
       WHERE id=$1 RETURNING ${PUBLIC_COLS}`,
      [id, p.name, p.category, p.description, p.url, p.tags, p.sort_order, p.image_url, p.image_public_id],
    )
  ).rows[0];

export const deleteProject = async (id) => (await pool.query("DELETE FROM projects WHERE id = $1", [id])).rowCount > 0;
