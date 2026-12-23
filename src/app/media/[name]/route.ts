import { readUpload } from "@/lib/storage";
export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const data = await readUpload((await params).name);
  return data ? new Response(new Uint8Array(data), { headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, immutable" } }) : new Response("Not found", { status: 404 });
}
