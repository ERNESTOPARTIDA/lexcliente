"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { and, desc, eq } from "drizzle-orm";
import { db, usuarios, casos, eventos, documentos, mensajes, avisos, pagos, despacho } from "@/db";
import { crearSesion, cerrarSesion, checkPassword, hashPassword, requerirUsuario, casoPermitido, usuarioActual } from "@/lib/auth";
import { AREAS, DOCS, ETAPAS, SLOTS, MODOS } from "@/lib/constantes";
import { dinero, enHorario, fecha, diasHabiles } from "@/lib/formato";

export type Estado = { error?: string; ok?: string } | undefined;

const txt = (f: FormData, k: string, max = 2000) => String(f.get(k) ?? "").trim().slice(0, max);
const num = (f: FormData, k: string) => Math.round(Number(f.get(k)));
const MAX_ARCHIVO = 10 * 1024 * 1024;

async function config() {
  const r = await db.select().from(despacho).where(eq(despacho.id, 1)).limit(1);
  return r[0];
}

async function aviso(casoId: number, texto: string) {
  await db.insert(avisos).values({ casoId, texto });
}

/* ---------- sesión ---------- */

export async function iniciarSesion(_: Estado, f: FormData): Promise<Estado> {
  const email = txt(f, "email", 200).toLowerCase();
  const r = await db.select().from(usuarios).where(eq(usuarios.email, email)).limit(1);
  const u = r[0];
  if (!u || !(await checkPassword(txt(f, "password", 200), u.passwordHash))) return { error: "Correo o contraseña incorrectos." };
  await crearSesion(u.id);
  redirect(u.rol === "abogado" ? "/panel" : "/mi-caso");
}

export async function salir() {
  await cerrarSesion();
  redirect("/");
}

/* ---------- registro y primera consulta ---------- */

export async function registrarConsulta(_: Estado, f: FormData): Promise<Estado> {
  const a = AREAS.find((x) => x.k === txt(f, "area", 40));
  if (!a) return { error: "Elige un área." };
  const actual = await usuarioActual();
  if (actual?.rol === "abogado") return { error: "Entra con una cuenta de cliente para registrar una consulta." };

  const descripcion = txt(f, "descripcion", 5000);
  const citaFecha = txt(f, "citaFecha", 10), citaHora = txt(f, "citaHora", 5), citaModo = txt(f, "citaModo", 20);
  if (!descripcion) return { error: "Describe tu situación." };
  if (!diasHabiles(10).includes(citaFecha) || !SLOTS.includes(citaHora) || !MODOS.includes(citaModo)) return { error: "Elige un día, una hora y una modalidad válidos." };
  if (f.get("privacidad") !== "on") return { error: "Debes aceptar el aviso de privacidad." };

  let clienteId = actual?.id;
  if (!clienteId) {
    const nombre = txt(f, "nombre", 120), email = txt(f, "email", 200).toLowerCase(), telefono = txt(f, "telefono", 30), password = txt(f, "password", 200);
    if (!nombre || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: "Escribe tu nombre y un correo válido." };
    if (password.length < 8) return { error: "La contraseña debe tener al menos 8 caracteres." };
    const ya = await db.select({ id: usuarios.id }).from(usuarios).where(eq(usuarios.email, email)).limit(1);
    if (ya.length) return { error: "Ya existe una cuenta con ese correo. Inicia sesión para registrar otra consulta." };
    const [u] = await db.insert(usuarios).values({ nombre, email, telefono, passwordHash: await hashPassword(password), rol: "cliente", avisoPrivacidadAt: new Date() }).returning({ id: usuarios.id });
    clienteId = u.id;
  }

  const ocupado = await db.select({ id: casos.id }).from(casos).where(and(eq(casos.citaFecha, citaFecha), eq(casos.citaHora, citaHora))).limit(1);
  if (ocupado.length) return { error: "Ese horario se acaba de ocupar. Elige otro." };

  const cfg = await config();
  const costo = cfg?.costoConsulta ?? 800;
  const respuestas = a.q.map((p, i) => ({ p, r: txt(f, "q" + i, 500) }));

  const casoId = await db.transaction(async (tx) => {
    const [c] = await tx.insert(casos).values({ clienteId: clienteId!, area: a.k, descripcion, respuestas, citaFecha, citaHora, citaModo }).returning({ id: casos.id });
    await tx.insert(documentos).values((DOCS[a.k] ?? []).map((nombre) => ({ casoId: c.id, nombre })));
    await tx.insert(eventos).values({ casoId: c.id, etapa: 0, nota: `Consulta pagada (${dinero(costo)}) y agendada: ${fecha(citaFecha)}, ${citaHora}, ${citaModo.toLowerCase()}.` });
    // Pago simulado: aquí se conectará Mercado Pago o Stripe.
    await tx.insert(pagos).values({ casoId: c.id, monto: costo, concepto: "Consulta inicial" });
    await tx.insert(avisos).values({ casoId: c.id, texto: `Tu primera consulta quedó agendada para el ${fecha(citaFecha)} a las ${citaHora} (${citaModo.toLowerCase()}).` });
    return c.id;
  });

  if (!actual) await crearSesion(clienteId);
  redirect(`/mi-caso/${casoId}`);
}

/* ---------- mensajes ---------- */

export async function enviarMensaje(casoId: number, _: Estado, f: FormData): Promise<Estado> {
  const u = await requerirUsuario();
  const c = await casoPermitido(u, casoId);
  if (!c) return { error: "No tienes acceso a este caso." };
  const texto = txt(f, "texto", 4000);
  if (!texto) return;
  await db.insert(mensajes).values({ casoId, autor: u.rol, texto });
  if (u.rol === "cliente") {
    const cfg = await config();
    if (cfg && cfg.autoRespuesta && !enHorario(cfg)) {
      const [ult] = await db.select().from(mensajes).where(and(eq(mensajes.casoId, casoId), eq(mensajes.autor, "auto"))).orderBy(desc(mensajes.creado)).limit(1);
      if (!ult || Date.now() - ult.creado.getTime() > 36e5) await db.insert(mensajes).values({ casoId, autor: "auto", texto: cfg.autoRespuesta });
    }
  } else {
    await aviso(casoId, "Tienes un mensaje nuevo del despacho.");
  }
  revalidatePath(`/mi-caso/${casoId}`);
  revalidatePath(`/panel/casos/${casoId}`);
  return { ok: "enviado" };
}

/* ---------- documentos ---------- */

export async function subirDocumento(docId: number, _: Estado, f: FormData): Promise<Estado> {
  const u = await requerirUsuario("cliente");
  const [d] = await db.select({ id: documentos.id, casoId: documentos.casoId, recibido: documentos.recibido }).from(documentos).where(eq(documentos.id, docId)).limit(1);
  if (!d || !(await casoPermitido(u, d.casoId))) return { error: "No tienes acceso a este documento." };
  if (d.recibido) return { error: "Este documento ya fue recibido por el despacho." };
  const file = f.get("archivo");
  if (!(file instanceof File) || file.size === 0) return { error: "Elige un archivo." };
  if (file.size > MAX_ARCHIVO) return { error: "El archivo pesa más de 10 MB." };
  if (!/^image\/(jpeg|png|webp|heic|heif)$|^application\/pdf$/.test(file.type)) return { error: "Sube una foto (JPG, PNG) o un PDF." };
  await db.update(documentos).set({
    archivoNombre: file.name.slice(0, 200), archivoTipo: file.type, archivoDatos: Buffer.from(await file.arrayBuffer()), subido: new Date(),
  }).where(eq(documentos.id, docId));
  revalidatePath(`/mi-caso/${d.casoId}`);
  return { ok: "Documento subido. El despacho lo revisará." };
}

export async function marcarDocumento(docId: number, recibido: boolean) {
  await requerirUsuario("abogado");
  const [d] = await db.update(documentos).set({ recibido }).where(eq(documentos.id, docId)).returning({ casoId: documentos.casoId, nombre: documentos.nombre });
  if (d && recibido) await aviso(d.casoId, `Recibimos tu documento: ${d.nombre}.`);
  if (d) revalidatePath(`/panel/casos/${d.casoId}`);
}

export async function solicitarDocumento(casoId: number, _: Estado, f: FormData): Promise<Estado> {
  await requerirUsuario("abogado");
  const nombre = txt(f, "nombre", 200);
  if (!nombre) return { error: "Escribe el nombre del documento." };
  await db.insert(documentos).values({ casoId, nombre });
  await aviso(casoId, `El despacho te solicita un documento: ${nombre}.`);
  revalidatePath(`/panel/casos/${casoId}`);
  return { ok: "Documento solicitado." };
}

/* ---------- gestión del caso (abogado) ---------- */

export async function registrarAvance(casoId: number, _: Estado, f: FormData): Promise<Estado> {
  await requerirUsuario("abogado");
  const [c] = await db.select().from(casos).where(eq(casos.id, casoId)).limit(1);
  if (!c) return { error: "Caso no encontrado." };
  const nota = txt(f, "nota", 3000), avanzar = f.get("avanzar") === "1";
  if (!avanzar && !nota) return { error: "Escribe una nota para enviarla." };
  const etapa = Math.min(ETAPAS.length - 1, c.etapa + (avanzar ? 1 : 0));
  await db.update(casos).set({ etapa }).where(eq(casos.id, casoId));
  await db.insert(eventos).values({ casoId, etapa, nota });
  await aviso(casoId, avanzar ? `Tu caso avanzó a la etapa “${ETAPAS[etapa]}”.${nota ? " " + nota : ""}` : nota);
  revalidatePath(`/panel/casos/${casoId}`);
  return { ok: avanzar ? "Etapa actualizada; el cliente recibió un aviso." : "Nota enviada al cliente." };
}

export async function programarAudiencia(casoId: number, _: Estado, f: FormData): Promise<Estado> {
  await requerirUsuario("abogado");
  const audienciaFecha = txt(f, "fecha", 10), audienciaTipo = txt(f, "tipo", 200);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(audienciaFecha) || !audienciaTipo) return { error: "Escribe la fecha y el tipo de audiencia." };
  await db.update(casos).set({ audienciaFecha, audienciaTipo }).where(eq(casos.id, casoId));
  await aviso(casoId, `Se programó ${audienciaTipo.toLowerCase()} para el ${fecha(audienciaFecha)}.`);
  revalidatePath(`/panel/casos/${casoId}`);
  return { ok: "Audiencia programada." };
}

export async function actualizarHonorarios(casoId: number, _: Estado, f: FormData): Promise<Estado> {
  await requerirUsuario("abogado");
  const h = num(f, "honorarios");
  if (!(h >= 0)) return { error: "Escribe un monto válido." };
  await db.update(casos).set({ honorarios: h }).where(eq(casos.id, casoId));
  revalidatePath(`/panel/casos/${casoId}`);
  return { ok: "Honorarios actualizados." };
}

export async function registrarPago(casoId: number, _: Estado, f: FormData): Promise<Estado> {
  await requerirUsuario("abogado");
  const m = num(f, "monto");
  if (!(m > 0)) return { error: "Escribe un monto mayor a cero." };
  const [c] = await db.select({ pagado: casos.pagado }).from(casos).where(eq(casos.id, casoId)).limit(1);
  if (!c) return { error: "Caso no encontrado." };
  await db.update(casos).set({ pagado: c.pagado + m }).where(eq(casos.id, casoId));
  await db.insert(pagos).values({ casoId, monto: m, concepto: txt(f, "concepto", 200) || "Abono a honorarios" });
  await aviso(casoId, `Registramos tu pago de ${dinero(m)}. ¡Gracias!`);
  revalidatePath(`/panel/casos/${casoId}`);
  return { ok: "Pago registrado." };
}

/* ---------- encuesta ---------- */

export async function enviarEncuesta(casoId: number, _: Estado, f: FormData): Promise<Estado> {
  const u = await requerirUsuario("cliente");
  const c = await casoPermitido(u, casoId);
  if (!c) return { error: "No tienes acceso a este caso." };
  if (c.etapa < ETAPAS.length - 1) return { error: "La encuesta se habilita al cerrar el caso." };
  if (c.encuestaCal) return { error: "Ya enviaste tu opinión." };
  const cal = num(f, "cal");
  if (!(cal >= 1 && cal <= 5)) return { error: "Elige de 1 a 5 estrellas." };
  await db.update(casos).set({ encuestaCal: cal, encuestaCom: txt(f, "comentario", 2000), encuestaAt: new Date() }).where(eq(casos.id, casoId));
  revalidatePath(`/mi-caso/${casoId}`);
  return { ok: "¡Gracias por tu opinión!" };
}

/* ---------- horario del despacho ---------- */

export async function guardarHorario(_: Estado, f: FormData): Promise<Estado> {
  await requerirUsuario("abogado");
  const dias = f.getAll("dias").map(Number).filter((d) => d >= 0 && d <= 6);
  const hm = /^\d{2}:\d{2}$/;
  const inicio = txt(f, "inicio", 5), fin = txt(f, "fin", 5);
  if (!hm.test(inicio) || !hm.test(fin) || inicio >= fin) return { error: "Revisa las horas de apertura y cierre." };
  await db.update(despacho).set({
    nombre: txt(f, "nombre", 200) || "Despacho", inicio, fin, dias, autoRespuesta: txt(f, "auto", 1000),
    whatsapp: txt(f, "whatsapp", 20).replace(/\D/g, ""), costoConsulta: Math.max(0, num(f, "costo") || 0),
  }).where(eq(despacho.id, 1));
  revalidatePath("/", "layout");
  return { ok: "Configuración guardada." };
}
