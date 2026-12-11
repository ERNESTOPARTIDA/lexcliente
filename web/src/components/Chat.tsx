import { asc, eq } from "drizzle-orm";
import { db, mensajes } from "@/db";
import { enHorario, fechaHora } from "@/lib/formato";
import { getDespacho } from "@/lib/despacho";
import { enviarMensaje } from "@/app/acciones";
import { Formulario } from "./Formulario";
import { Refrescar } from "./Refrescar";
import { BajarChat } from "./BajarChat";

export async function Chat({ casoId, yo, titulo }: { casoId: number; yo: "cliente" | "abogado"; titulo: string }) {
  const [ms, d] = await Promise.all([
    db.select().from(mensajes).where(eq(mensajes.casoId, casoId)).orderBy(asc(mensajes.creado)),
    getDespacho(),
  ]);
  const on = enHorario(d);
  return (
    <section className="card chat">
      <div className="dhead">
        <h3>Mensajes con {titulo}</h3>
        <span className={"estado" + (on ? "" : " off")}><i />{on ? "En horario de atención" : "Fuera de horario"}</span>
      </div>
      <div className="msgs" id="msgs">
        {ms.length === 0 && <p className="note" style={{ textAlign: "center" }}>Aún no hay mensajes.</p>}
        {ms.map((m) => (
          <div key={m.id} className={"m " + (m.autor === "auto" ? "auto" : m.autor === yo ? "yo" : "otro")}>
            {m.texto}
            <time>{m.autor === "auto" ? "Respuesta automática · " : ""}{fechaHora(m.creado)}</time>
          </div>
        ))}
      </div>
      <Formulario action={enviarMensaje.bind(null, casoId)} className="send">
        <input name="texto" placeholder="Escribe un mensaje" autoComplete="off" aria-label="Mensaje" required />
        <button className="btn">Enviar</button>
      </Formulario>
      <Refrescar />
      <BajarChat n={ms.length} />
    </section>
  );
}
