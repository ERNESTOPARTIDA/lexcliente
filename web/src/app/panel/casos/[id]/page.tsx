import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, desc, eq } from "drizzle-orm";
import { db, usuarios, documentos, pagos } from "@/db";
import { requerirUsuario, casoPermitido } from "@/lib/auth";
import { area, ETAPAS } from "@/lib/constantes";
import { dinero, fecha, fechaHora, estrellas } from "@/lib/formato";
import { Stepper } from "@/components/Stepper";
import { Chat } from "@/components/Chat";
import { Formulario } from "@/components/Formulario";
import { registrarAvance, programarAudiencia, solicitarDocumento, marcarDocumento, actualizarHonorarios, registrarPago } from "@/app/acciones";

export default async function CasoAbogado({ params }: { params: Promise<{ id: string }> }) {
  const u = await requerirUsuario("abogado");
  const c = await casoPermitido(u, Number((await params).id));
  if (!c) notFound();
  const [[cl], docs, ps] = await Promise.all([
    db.select().from(usuarios).where(eq(usuarios.id, c.clienteId)).limit(1),
    db.select({ id: documentos.id, nombre: documentos.nombre, recibido: documentos.recibido, archivoNombre: documentos.archivoNombre, subido: documentos.subido }).from(documentos).where(eq(documentos.casoId, c.id)).orderBy(asc(documentos.id)),
    db.select().from(pagos).where(eq(pagos.casoId, c.id)).orderBy(desc(pagos.creado)),
  ]);
  const saldo = Math.max(0, c.honorarios - c.pagado);
  const fin = ETAPAS.length - 1;

  return (
    <div className="stack">
      <p style={{ margin: 0 }}><Link href="/panel">← Volver al panel</Link></p>
      <section className="card">
        <div className="dhead">
          <div><p className="note" style={{ margin: 0 }}>{area(c.area).t} · cliente desde {fechaHora(c.creado)}</p><h2>{cl.nombre}</h2></div>
          <div className="note" style={{ textAlign: "right" }}>{cl.email}<br />{cl.telefono}</div>
        </div>
        {c.descripcion && <p>{c.descripcion}</p>}
        <details>
          <summary>Formulario de primera consulta</summary>
          <dl className="qa">
            {c.respuestas.map((r) => <div key={r.p}><dt>{r.p}</dt><dd>{r.r || "—"}</dd></div>)}
            {c.citaFecha && <div><dt>Cita inicial</dt><dd>{fecha(c.citaFecha)}, {c.citaHora} · {c.citaModo}</dd></div>}
          </dl>
        </details>
      </section>

      {c.encuestaCal && (
        <section className="card">
          <h3>Opinión del cliente</h3>
          <p style={{ margin: "8px 0 0", fontSize: 20, color: "var(--g2)" }}>{estrellas(c.encuestaCal)}</p>
          {c.encuestaCom && <p style={{ margin: "6px 0 0" }}>{c.encuestaCom}</p>}
        </section>
      )}

      <section className="card">
        <h3>Estado del caso</h3>
        <div style={{ margin: "14px 0" }}><Stepper etapa={c.etapa} /></div>
        <Formulario action={registrarAvance.bind(null, c.id)}>
          <label htmlFor="nota">Nota para el cliente</label>
          <textarea id="nota" name="nota" placeholder="Qué pasó y qué sigue. El cliente recibe un aviso." />
          <div className="actions">
            {c.etapa < fin && <button className="btn" name="avanzar" value="1">Avanzar a “{ETAPAS[c.etapa + 1]}”</button>}
            <button className="btn ghost" name="avanzar" value="0">Enviar solo la nota</button>
          </div>
        </Formulario>
      </section>

      <div className="cols" style={{ margin: 0 }}>
        <div className="stack">
          <section className="card">
            <h3>Próxima audiencia</h3>
            {c.audienciaFecha ? <p style={{ margin: "8px 0 0" }}><b>{c.audienciaTipo}</b> · {fecha(c.audienciaFecha)}</p> : <p className="note">Sin audiencia programada.</p>}
            <Formulario action={programarAudiencia.bind(null, c.id)} className="row">
              <div><label htmlFor="aud-f">Fecha</label><input id="aud-f" name="fecha" type="date" required /></div>
              <div><label htmlFor="aud-t">Tipo</label><input id="aud-t" name="tipo" placeholder="Audiencia de pruebas" required /></div>
              <button className="btn">Programar</button>
            </Formulario>
          </section>

          <section className="card">
            <h3>Documentos</h3>
            <ul className="docs">
              {docs.map((x) => (
                <li key={x.id}>
                  <span style={{ flex: 1 }}>{x.nombre}
                    {x.archivoNombre && <span className="fn"><a href={`/api/documentos/${x.id}`} target="_blank" rel="noopener">{x.archivoNombre}</a> · subido {fechaHora(x.subido)}</span>}
                  </span>
                  <span className={"st " + (x.recibido ? "ok" : x.archivoNombre ? "rev" : "pend")}>{x.recibido ? "Recibido" : x.archivoNombre ? "En revisión" : "Pendiente"}</span>
                  <form action={marcarDocumento.bind(null, x.id, !x.recibido)}><button className="btn ghost sm">{x.recibido ? "Desmarcar" : "Marcar recibido"}</button></form>
                </li>
              ))}
            </ul>
            <Formulario action={solicitarDocumento.bind(null, c.id)} className="row">
              <div><label htmlFor="doc-n">Solicitar otro documento</label><input id="doc-n" name="nombre" required /></div>
              <button className="btn ghost">Agregar</button>
            </Formulario>
          </section>

          <section className="card">
            <h3>Honorarios y pagos</h3>
            <div className="bal">
              <div><span className="note">Pactados</span><b>{dinero(c.honorarios)}</b></div>
              <div><span className="note">Pagado</span><b>{dinero(c.pagado)}</b></div>
              <div><span className="note">Saldo</span><b className={saldo ? "pend" : "ok"}>{dinero(saldo)}</b></div>
            </div>
            <Formulario action={actualizarHonorarios.bind(null, c.id)} className="row">
              <div><label htmlFor="hon">Honorarios pactados</label><input id="hon" name="honorarios" type="number" min="0" step="100" inputMode="numeric" required /></div>
              <button className="btn ghost">Actualizar</button>
            </Formulario>
            <Formulario action={registrarPago.bind(null, c.id)} className="row">
              <div><label htmlFor="monto">Registrar pago recibido</label><input id="monto" name="monto" type="number" min="1" step="1" inputMode="numeric" required /></div>
              <div><label htmlFor="concepto">Concepto</label><input id="concepto" name="concepto" placeholder="Abono a honorarios" /></div>
              <button className="btn">Registrar</button>
            </Formulario>
            {ps.length > 0 && <ul className="avisos">{ps.map((p) => <li key={p.id}>{dinero(p.monto)} · {p.concepto}<time>{fechaHora(p.creado)}</time></li>)}</ul>}
          </section>
        </div>
        <Chat casoId={c.id} yo="abogado" titulo={cl.nombre} />
      </div>
    </div>
  );
}
