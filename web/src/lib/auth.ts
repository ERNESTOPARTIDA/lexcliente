import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { eq, and, gt } from "drizzle-orm";
import { db, sesiones, usuarios, casos, type Usuario } from "@/db";

const COOKIE = "lex_sesion";
const DIAS = 14;
const hash = (t: string) => createHash("sha256").update(t).digest("hex");

export const hashPassword = (p: string) => bcrypt.hash(p, 12);
export const checkPassword = (p: string, h: string) => bcrypt.compare(p, h);

export async function crearSesion(usuarioId: number) {
  const token = randomBytes(32).toString("base64url");
  const expira = new Date(Date.now() + DIAS * 864e5);
  await db.insert(sesiones).values({ id: hash(token), usuarioId, expira });
  (await cookies()).set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", expires: expira });
}

export async function cerrarSesion() {
  const c = await cookies();
  const t = c.get(COOKIE)?.value;
  if (t) await db.delete(sesiones).where(eq(sesiones.id, hash(t)));
  c.delete(COOKIE);
}

export async function usuarioActual(): Promise<Usuario | null> {
  const t = (await cookies()).get(COOKIE)?.value;
  if (!t) return null;
  const r = await db
    .select({ u: usuarios })
    .from(sesiones)
    .innerJoin(usuarios, eq(usuarios.id, sesiones.usuarioId))
    .where(and(eq(sesiones.id, hash(t)), gt(sesiones.expira, new Date())))
    .limit(1);
  return r[0]?.u ?? null;
}

export async function requerirUsuario(rol?: "cliente" | "abogado") {
  const u = await usuarioActual();
  if (!u) redirect("/login");
  if (rol && u.rol !== rol) redirect(u.rol === "abogado" ? "/panel" : "/mi-caso");
  return u;
}

/** Devuelve el caso si el usuario puede verlo: el abogado ve todos; el cliente solo los suyos. */
export async function casoPermitido(u: Usuario, casoId: number) {
  const r = await db.select().from(casos).where(eq(casos.id, casoId)).limit(1);
  const c = r[0];
  if (!c) return null;
  if (u.rol === "abogado" || c.clienteId === u.id) return c;
  return null;
}
