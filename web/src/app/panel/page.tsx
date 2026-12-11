import Link from "next/link";
import { desc, sql } from "drizzle-orm";
import { db, casos, usuarios, mensajes } from "@/db";
import { eq } from "drizzle-orm";
import { requerirUsuario } from "@/lib/auth";
import { area, ETAPAS } from "@/lib/constantes";
import { dinero, fecha, fechaHora, hoyMx, estrellas, enHorario } from "@/lib/formato";
import { getDespacho } from "@/lib/despacho";
import { DIAS } from "@/lib/constantes";

const FILTROS: [string, string][] = [["todos", "Todos"], ["nuevos", "Nuevos"], ["activos", "Activos"], ["saldo", "Con saldo"], ["cerrados", "Cerrados"]];

export default async function Panel({ searchParams }: { searchParams: Promise<{ f?: string; q?: string }> }) {
  await requerirUsuario("abogado");
  const { f = "todos", q = "" } = await searchParams;
  const ultimo = db.select({ casoId: mensajes.casoId, autor: mensajes.autor, n: sql<number>`row_number() over (partition by ${mensajes.casoId} order by ${mensajes.creado} desc)`.as("n") }).from(mensajes).as("ultimo");
  const [filas, d] = await Promise.all([
    db.select({ c: casos, nombre: usuarios.nombre, ultimoAutor: ultimo.autor })
      .from(casos).innerJoin(usuarios, eq(usuarios.id, casos.clienteId))
      .leftJoin(ultimo, sql`${ultimo.casoId} = ${casos.id} and ${ultimo.n} = 1`)
      .orderBy(desc(casos.creado)),
    getDespacho(),
  ]);
  const hoy = hoyMx(), fin = ETAPAS.length - 1;
  const saldo = (c: typeof filas[0]["c"]) => Math.max(0, c.honorarios - c.pagado);
  const activos = filas.filter((x) => x.c.etapa >= 1 && x.c.etapa < fin).length;
  const nuevos = filas.filter((x) => x.c.etapa === 0).length;
  const deuda = filas.reduce((s, x) => s + saldo(x.c), 0);
  const conDeuda = filas.filter((x) => saldo(x.c) > 0).length;
  const encs = filas.filter((x) => x.c.encuestaCal).sort((a, b) => +(b.c.encuestaAt ?? 0) - +(a.c.encuestaAt ?? 0));
  const prom = encs.length ? (encs.reduce((s, x) => s + (x.c.encuestaCal ?? 0), 0) / encs.length).toFixed(1) + " ★" : "—";

  const agenda: { f: string; t: string; s: string; id: number; nombre: string }[] = [];
  for (const { c, nombre } of filas) {
    if (c.etapa === 0 && c.citaFecha && c.citaFecha >= hoy) agenda.push({ f: c.citaFecha, t: `Primera consulta · ${c.citaHora}`, s: c.citaModo ?? "", id: c.id, nombre });
    if (c.audienciaFecha && c.audienciaFecha >= hoy) agenda.push({ f: c.audienciaFecha, t: c.audienciaTipo ?? "Audiencia", s: area(c.area).t, id: c.id, nombre });
  }
  agenda.sort((a, b) => a.f.localeCompare(b.f));

  const pasa: Record<string, (c: typeof filas[0]["c"]) => boolean> = {
    todos: () => true, nuevos: (c) => c.etapa === 0, activos: (c) => c.etapa >= 1 && c.etapa < fin, cerrados: (c) => c.etapa >= fin, saldo: (c) => saldo(c) > 0,
  };
  const qq = q.trim().toLowerCase();
  const vis = filas.filter((x) => (pasa[f] ?? pasa.todos)(x.c)).filter((x) => !qq || x.nombre.toLowerCase().includes(qq) || area(x.c.area).t.toLowerCase().includes(qq));

  return (
    <>
      <div className="kpis">
        <div><b>{filas.length}</b><span>Casos</span></div>
        <div><b>{activos}</b><span>Casos activos</span></div>
        <div className={nuevos ? "warn" : ""}><b>{nuevos}</b><span>Consultas nuevas</span></div>
        <div><b>{agenda.length}</b><span>Citas y audiencias próximas</span></div>
        <div><b>{prom}</b><span>Satisfacción · {encs.length} {encs.length === 1 ? "opinión" : "opiniones"}</span></div>
        <div className={deuda ? "warn" : ""}><b>{dinero(deuda).replace(" MXN", "")}</b><span>Pagos pendientes · {conDeuda} caso{conDeuda === 1 ? "" : "s"}</span></div>
      </div>
      <div className="lay">
        <div className="stack">
          <section className="card">
            <h3>Agenda</h3>
            {agenda.length ? <ul className="agenda">{agenda.slice(0, 8).map((x, i) => {
              const [y, m, dd] = x.f.split("-").map(Number);
              const mes = new Date(Date.UTC(y, m - 1, dd, 12)).toLocaleDateString("es-MX", { month: "short", timeZone: "UTC" });
              return <li key={i}><span className="d">{mes}<b>{dd}</b></span><Link href={`/panel/casos/${x.id}`}>{x.nombre}<small>{x.t} · {x.s}</small></Link></li>;
            })}</ul> : <p className="note">Sin citas ni audiencias próximas.</p>}
          </section>
          <section className="card">
            <h3>Opiniones de clientes</h3>
            {encs.length ? <ul className="opin">{encs.slice(0, 3).map((x) => (
              <li key={x.c.id}><span style={{ color: "var(--g2)" }}>{estrellas(x.c.encuestaCal ?? 0)}</span> {x.nombre}{x.c.encuestaCom && <><br />{x.c.encuestaCom}</>}<small>{fechaHora(x.c.encuestaAt)}</small></li>
            ))}</ul> : <p className="note">Al cerrar un caso, el cliente puede calificar la atención.</p>}
          </section>
          <section className="card">
            <div className="dhead"><h3>Despacho</h3><Link className="btn ghost sm" href="/panel/configuracion">Configurar</Link></div>
            <p className="note">{d.dias.map((x) => DIAS[x]).join(" ")} · {d.inicio}–{d.fin} · {enHorario(d) ? "abierto ahora" : "cerrado ahora"}. Consulta inicial: {dinero(d.costoConsulta)}.</p>
          </section>
        </div>
        <section className="card">
          <h3>Casos</h3>
          <form className="row" style={{ marginTop: 10 }}>
            <input type="hidden" name="f" value={f} />
            <div><label htmlFor="q" className="note" style={{ fontWeight: 500, marginTop: 0 }}>Buscar por cliente o área</label><input id="q" name="q" type="search" defaultValue={q} /></div>
            <button className="btn ghost">Buscar</button>
          </form>
          <div className="chips" style={{ marginTop: 10 }}>
            {FILTROS.map(([k, t]) => <Link key={k} className="chip" href={`/panel?f=${k}${q ? `&q=${encodeURIComponent(q)}` : ""}`} aria-current={f === k ? "page" : undefined}>{t}</Link>)}
          </div>
          <ul className="list">
            {vis.map(({ c, nombre, ultimoAutor }) => (
              <li key={c.id}><Link href={`/panel/casos/${c.id}`}>
                <strong>{nombre}{ultimoAutor === "cliente" && <span className="dot" title="Mensaje sin responder" />}</strong>
                <span className={"tag" + (c.etapa === 0 ? " new" : "")}>{ETAPAS[c.etapa]}</span>
                <small>{area(c.area).t}{c.etapa === 0 && c.citaFecha ? ` · cita ${fecha(c.citaFecha)} ${c.citaHora}` : ""}{saldo(c) ? ` · saldo ${dinero(saldo(c))}` : ""}</small>
              </Link></li>
            ))}
            {vis.length === 0 && <li className="note" style={{ padding: 12 }}>No hay casos con este filtro.</li>}
          </ul>
        </section>
      </div>
    </>
  );
}
