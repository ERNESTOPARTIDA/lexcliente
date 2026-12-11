"use client";
import { useActionState, useRef, useState } from "react";
import { AREAS, SLOTS, MODOS, area as getArea } from "@/lib/constantes";
import { dinero, fecha } from "@/lib/formato";
import { registrarConsulta } from "../acciones";

const PASOS = ["Área del asunto", "Tu caso y tus datos", "Cita inicial", "Pago de la consulta"];

export function Registro({ dias, ocupados, costo, cliente, bloqueado }: {
  dias: string[]; ocupados: string[]; costo: number; cliente: string | null; bloqueado: boolean;
}) {
  const [paso, setPaso] = useState(0);
  const [area, setArea] = useState("");
  const [modo, setModo] = useState("");
  const [dia, setDia] = useState("");
  const [hora, setHora] = useState("");
  const [estado, enviar, pendiente] = useActionState(registrarConsulta, undefined);
  const datos = useRef<HTMLFieldSetElement>(null);
  const a = area ? getArea(area) : null;
  const tomados = new Set(ocupados);

  if (bloqueado) return <p className="empty">Estás en la cuenta del abogado. Para registrar una consulta usa una cuenta de cliente.</p>;

  const siguienteDatos = () => {
    const els = datos.current?.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input, textarea") ?? [];
    for (const el of els) if (!el.reportValidity()) return;
    setPaso(2);
  };

  return (
    <div className="wiz">
      <ol className="wsteps">
        {PASOS.map((p, i) => (
          <li key={p} className={i === paso ? "on" : i < paso ? "done" : ""}><b>{i < paso ? "✓" : i + 1}</b>{p}</li>
        ))}
      </ol>
      <form action={enviar}>
        <input type="hidden" name="area" value={area} />
        <input type="hidden" name="citaModo" value={modo} />
        <input type="hidden" name="citaFecha" value={dia} />
        <input type="hidden" name="citaHora" value={hora} />

        <section hidden={paso !== 0}>
          <h2>¿Sobre qué tema necesitas un abogado?</h2>
          <p className="note">Elige el área; el formulario se adapta a tu asunto.</p>
          <div className="areas">
            {AREAS.map((x) => (
              <button type="button" key={x.k} className="area" aria-pressed={area === x.k} onClick={() => { setArea(x.k); setPaso(1); }}>
                <strong>{x.t}</strong><span>{x.d}</span>
              </button>
            ))}
          </div>
        </section>

        <fieldset ref={datos} hidden={paso !== 1} style={{ border: 0, padding: 0, margin: 0 }}>
          {a && <>
            <h2>Cuéntanos tu caso · {a.t}</h2>
            {!cliente && <div className="grid2">
              <div><label htmlFor="nombre">Nombre completo</label><input id="nombre" name="nombre" required autoComplete="name" /></div>
              <div><label htmlFor="email">Correo electrónico</label><input id="email" name="email" type="email" required autoComplete="email" /></div>
              <div><label htmlFor="telefono">Teléfono</label><input id="telefono" name="telefono" type="tel" autoComplete="tel" /></div>
              <div><label htmlFor="password">Crea una contraseña</label><input id="password" name="password" type="password" minLength={8} required autoComplete="new-password" /></div>
            </div>}
            {cliente && <p className="note">Registrando una nueva consulta para {cliente}.</p>}
            {a.q.map((q, i) => (
              <div key={q}><label htmlFor={"q" + i}>{q}</label><input id={"q" + i} name={"q" + i} /></div>
            ))}
            {a.aviso && <p className="plazo">{a.aviso}</p>}
            <label htmlFor="descripcion">Describe tu situación</label>
            <textarea id="descripcion" name="descripcion" required placeholder="Qué pasó, desde cuándo y qué te gustaría lograr" />
            <label style={{ display: "flex", gap: 10, alignItems: "start", fontWeight: 500 }}>
              <input type="checkbox" name="privacidad" required style={{ width: 20, height: 20, flex: "none", marginTop: 2 }} />
              Acepto el aviso de privacidad y el tratamiento de mis datos personales conforme a la LFPDPPP.
            </label>
          </>}
          <div className="actions">
            <button type="button" className="btn ghost" onClick={() => setPaso(0)}>Atrás</button>
            <button type="button" className="btn" onClick={siguienteDatos}>Continuar a la cita</button>
          </div>
        </fieldset>

        <section hidden={paso !== 2}>
          <h2>Agenda tu primera consulta</h2>
          <label>Modalidad</label>
          <div className="chips">{MODOS.map((m) => <button type="button" key={m} className="chip" aria-pressed={modo === m} onClick={() => setModo(m)}>{m}</button>)}</div>
          <label>Día</label>
          <div className="chips">{dias.map((x) => <button type="button" key={x} className="chip" aria-pressed={dia === x} onClick={() => { setDia(x); setHora(""); }}>{fecha(x)}</button>)}</div>
          {dia && <>
            <label>Hora</label>
            <div className="chips">{SLOTS.map((h) => <button type="button" key={h} className="chip" aria-pressed={hora === h} disabled={tomados.has(`${dia} ${h}`)} onClick={() => setHora(h)}>{h}</button>)}</div>
          </>}
          <div className="actions">
            <button type="button" className="btn ghost" onClick={() => setPaso(1)}>Atrás</button>
            <button type="button" className="btn" disabled={!modo || !dia || !hora} onClick={() => setPaso(3)}>Continuar al pago</button>
          </div>
        </section>

        <section hidden={paso !== 3}>
          <h2>Confirma y paga tu consulta</h2>
          <dl className="sum">
            <div><dt>Área</dt><dd>{a?.t}</dd></div>
            <div><dt>Cita</dt><dd>{fecha(dia)}, {hora} · {modo}</dd></div>
          </dl>
          <p className="note">Total a pagar</p>
          <p className="total">{dinero(costo)}</p>
          <p className="note">Pago simulado en esta versión. La conexión con Mercado Pago o Stripe se agrega antes del lanzamiento.</p>
          {estado?.error && <p className="err" role="alert">{estado.error}</p>}
          <div className="actions">
            <button type="button" className="btn ghost" onClick={() => setPaso(2)}>Atrás</button>
            <button className="btn" disabled={pendiente}>{pendiente ? "Procesando…" : `Pagar ${dinero(costo)}`}</button>
          </div>
        </section>
      </form>
    </div>
  );
}
