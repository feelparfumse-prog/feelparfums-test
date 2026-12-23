import "server-only";
import path from "node:path";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import sharp from "sharp";

export const UPLOAD_DIR = path.join(/* turbopackIgnore: true */ process.cwd(), process.env.UPLOAD_DIR ?? "data/uploads");
const supabase = () => process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY ? { url: process.env.SUPABASE_URL.replace(/\/$/, ""), key: process.env.SUPABASE_SERVICE_ROLE_KEY, bucket: process.env.SUPABASE_BUCKET ?? "products" } : null;

/** New Supabase keys (sb_secret_…) go in `apikey` only; the older service_role key is also a bearer token. */
export const authHeaders = (key: string): Record<string, string> => (key.startsWith("sb_") ? { apikey: key } : { apikey: key, Authorization: `Bearer ${key}` });

/** Re-encodes every upload: strips metadata, rejects anything that is not really an image. */
export async function storeImage(file: File): Promise<string> {
  if (file.size > 10 * 1024 * 1024) throw new Error("Images can be at most 10 MB.");
  let data: Buffer;
  try { data = await sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 60_000_000 }).rotate().resize({ width: 1920, height: 2400, fit: "inside", withoutEnlargement: true }).webp({ quality: 88 }).toBuffer(); }
  catch { throw new Error(`“${file.name}” could not be read as an image. Use JPG, PNG, WebP or AVIF.`); }
  const name = `${randomUUID()}.webp`, s = supabase();
  if (s) {
    const r = await fetch(`${s.url}/storage/v1/object/${s.bucket}/${name}`, { method: "POST", headers: { ...authHeaders(s.key), "Content-Type": "image/webp" }, body: new Uint8Array(data) });
    if (!r.ok) throw new Error(`Supabase Storage refused the upload (${r.status}). Check the bucket “${s.bucket}”.`);
    return `${s.url}/storage/v1/object/public/${s.bucket}/${name}`;
  }
  await mkdir(UPLOAD_DIR, { recursive: true }); await writeFile(path.join(/* turbopackIgnore: true */ UPLOAD_DIR, name), data);
  return `/media/${name}`;
}
export async function readUpload(name: string) {
  if (!/^[a-f0-9-]{36}\.webp$/.test(name)) return null;
  try { return await readFile(path.join(/* turbopackIgnore: true */ UPLOAD_DIR, name)); } catch { return null; }
}
