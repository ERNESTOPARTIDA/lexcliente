import { eq } from "drizzle-orm";
import { db, documentos } from "@/db";
import { usuarioActual, casoPermitido } from "@/lib/auth";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const u = await usuarioActual();
  if (!u) return new Response("No autorizado", { status: 401 });
  const [d] = await db.select().from(documentos).where(eq(documentos.id, Number((await params).id))).limit(1);
  if (!d || !d.archivoDatos || !(await casoPermitido(u, d.casoId))) return new Response("No encontrado", { status: 404 });
  const nombre = encodeURIComponent(d.archivoNombre ?? "documento");
  return new Response(new Uint8Array(d.archivoDatos), {
    headers: {
      "Content-Type": d.archivoTipo ?? "application/octet-stream",
      "Content-Disposition": `inline; filename*=UTF-8''${nombre}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
