import { notFound } from "next/navigation";
import { asc, desc, eq } from "drizzle-orm";
import { db, avisos, eventos, documentos } from "@/db";
import { requerirUsuario, casoPermitido } from "@/lib/auth";
import { area, ETAPAS } from "@/lib/constantes";
import { dinero, fecha, fechaHora, hoyMx, estrellas } from "@/lib/formato";
import { getDespacho } from "@/lib/despacho";
import { Stepper } from "@/components/Stepper";
import { Chat } from "@/components/Chat";
import { Formulario } from "@/components/Formulario";
import { SubirArchivo } from "@/components/SubirArchivo";
import { subirDocumento, enviarEncuesta } from "@/app/acciones";

export default async function MiCaso({ params }: { params: Promise<{ id: string }> }) {
  const u = await requerirUsuario("cliente");
  const c = await casoPermitido(u, Number((await params).id));
  if (!c) notFound();
  const [avs, evs, docs, d] = await Promise.all([
    db.select().from(avisos).where(eq(avisos.casoId, c.id)).orderBy(desc(avisos.creado)).limit(5),
    db.select().from(eventos).where(eq(eventos.casoId, c.id)).orderBy(desc(eventos.creado)),
    db.select({ id: documentos.id, nombre: documentos.nombre, recibido: documentos.recibido, archivoNombre: documentos.archivoNombre }).from(documentos).where(eq(documentos.casoId, c.id)).orderBy(asc(documentos.id)),
    getDespacho(),
  ]);
  const saldo = Math.max(0, c.honorarios - c.pagado);
  const pendientes = docs.filter((x) => !x.recibido).length;
  const proxima = c.etapa === 0 && c.citaFecha ? ["Tu primera consulta", `${fecha(c.citaFecha)}, ${c.citaHora} · ${c.citaModo}`]
    : c.audienciaFecha && c.audienciaFecha >= hoyMx() ? [c.audienciaTipo || "Próxima audiencia", fecha(c.audienciaFecha)] : null;
  const cerrado = c.etapa >= ETAPAS.length - 1;

  return (
    <>
      <section className="hero">
        <div><p className="eyebrow">Tu caso · {area(c.area).t} · {u.nombre}</p><h2>{ETAPAS[c.etapa]}</h2></div>
        <Stepper etapa={c.etapa} />
        <div className="next">
          {proxima && <div>{proxima[0]}<b>{proxima[1]}</b></div>}
          <div>Documentos pendientes<b>{pendientes}</b></div>
          <div>Saldo por pagar<b>{dinero(saldo)}</b></div>
        </div>
      </section>

      {cerrado && (c.encuestaCal ? (
        <section className="card" style={{ marginTop: 20 }}>
          <h3>Gracias por tu opinión</h3>
          <p style={{ margin: "8px 0 0", fontSize: 22, color: "var(--g2)" }} aria-label={`${c.encuestaCal} de 5`}>{estrellas(c.encuestaCal)}</p>
          {c.encuestaCom && <p style={{ margin: "6px 0 0" }}>{c.encuestaCom}</p>}
        </section>
      ) : (
        <section className="card" style={{ marginTop: 20 }}>
          <h3>¿Cómo te atendimos?</h3>
          <p className="note" style={{ margin: "4px 0 0" }}>Tu caso quedó cerrado. Tu opinión ayuda al despacho a mejorar.</p>
          <Formulario action={enviarEncuesta.bind(null, c.id)}>
            <fieldset className="stars" style={{ border: 0, padding: 0 }}>
              <legend className="note">Calificación</legend>
              {[1, 2, 3, 4, 5].map((n) => <label key={n} aria-label={`${n} de 5`}><input type="radio" name="cal" value={n} required />★</label>)}
            </fieldset>
            <label htmlFor="comentario">Cuéntanos qué podemos mejorar (opcional)</label>
            <textarea id="comentario" name="comentario" />
            <div className="actions"><button className="btn">Enviar opinión</button></div>
          </Formulario>
        </section>
      ))}

      <div className="cols">
        <div className="stack">
          <section className="card">
            <h3>Avisos del despacho</h3>
            {avs.length ? <ul className="avisos">{avs.map((a) => <li key={a.id}>{a.texto}<time>{fechaHora(a.creado)}</time></li>)}</ul>
              : <p className="note">Aquí verás cada actualización de tu caso.</p>}
          </section>
          <section className="card">
            <h3>Línea de tiempo</h3>
            <ul className="tl">{evs.map((e) => <li key={e.id}><b>{ETAPAS[e.etapa]}</b><time>{fechaHora(e.creado)}</time>{e.nota && <p>{e.nota}</p>}</li>)}</ul>
          </section>
          <section className="card">
            <h3>Documentos que debes entregar</h3>
            <p className="note" style={{ margin: "4px 0 0" }}>Sube una foto clara o un PDF de cada documento (máximo 10 MB).</p>
            <ul className="docs">
              {docs.map((x) => (
                <li key={x.id}>
                  <span style={{ flex: 1 }}>{x.nombre}{x.archivoNombre && <span className="fn">{x.archivoNombre}</span>}</span>
                  {x.recibido ? <span className="st ok">Recibido</span> : <>
                    <span className={"st " + (x.archivoNombre ? "rev" : "pend")}>{x.archivoNombre ? "En revisión" : "Pendiente"}</span>
                    <SubirArchivo action={subirDocumento.bind(null, x.id)} etiqueta={x.archivoNombre ? "Cambiar" : "Subir foto o PDF"} />
                  </>}
                </li>
              ))}
            </ul>
          </section>
          <section className="card">
            <h3>Estado de cuenta</h3>
            <div className="bal">
              <div><span className="note">Honorarios</span><b>{dinero(c.honorarios)}</b></div>
              <div><span className="note">Pagado</span><b>{dinero(c.pagado)}</b></div>
              <div><span className="note">Saldo</span><b className={saldo ? "pend" : "ok"}>{dinero(saldo)}</b></div>
            </div>
          </section>
        </div>
        <Chat casoId={c.id} yo="cliente" titulo={d.nombre} />
      </div>
    </>
  );
}
