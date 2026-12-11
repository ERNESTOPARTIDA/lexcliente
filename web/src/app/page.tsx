import Link from "next/link";
import { getDespacho } from "@/lib/despacho";

export default async function Inicio() {
  const d = await getDespacho();
  const wa = d.whatsapp ? `https://wa.me/${d.whatsapp}` : null;
  return (
    <section className="bien">
      <p className="eyebrow">Portal de clientes · {d.nombre}</p>
      <h2>Tu asunto legal, claro y a la mano</h2>
      <p>Registra tu consulta en minutos, agenda tu cita y sigue tu caso paso a paso: etapas, documentos, pagos y mensajes con tu abogado en un solo lugar.</p>
      <div className="pasos3">
        <div><b>1</b>Elige el área y cuéntanos tu caso con un formulario guiado.</div>
        <div><b>2</b>Agenda tu primera consulta, presencial o por videollamada, y págala en línea.</div>
        <div><b>3</b>Sigue cada avance, sube tus documentos y escribe a tu abogado.</div>
      </div>
      <div className="ctas">
        <Link className="btn" href="/registro">Iniciar consulta</Link>
        <Link className="wa" href="/login">Ya tengo cuenta</Link>
        {wa && <a className="wa" href={wa} target="_blank" rel="noopener">WhatsApp del despacho</a>}
      </div>
    </section>
  );
}
