import Link from "next/link";
import { requerirUsuario } from "@/lib/auth";
import { getDespacho } from "@/lib/despacho";
import { DIAS } from "@/lib/constantes";
import { Formulario } from "@/components/Formulario";
import { guardarHorario } from "@/app/acciones";

export default async function Configuracion() {
  await requerirUsuario("abogado");
  const d = await getDespacho();
  return (
    <div className="stack" style={{ maxWidth: 720 }}>
      <p style={{ margin: 0 }}><Link href="/panel">← Volver al panel</Link></p>
      <section className="card">
        <h2>Configuración del despacho</h2>
        <Formulario action={guardarHorario} reset={false}>
          <label htmlFor="nombre">Nombre del despacho</label><input id="nombre" name="nombre" defaultValue={d.nombre} />
          <div className="grid2">
            <div><label htmlFor="inicio">Abre</label><input id="inicio" name="inicio" type="time" defaultValue={d.inicio} /></div>
            <div><label htmlFor="fin">Cierra</label><input id="fin" name="fin" type="time" defaultValue={d.fin} /></div>
            <div><label htmlFor="costo">Costo de la consulta inicial (MXN)</label><input id="costo" name="costo" type="number" min="0" step="50" defaultValue={d.costoConsulta} /></div>
            <div><label htmlFor="whatsapp">WhatsApp (con código de país)</label><input id="whatsapp" name="whatsapp" inputMode="numeric" defaultValue={d.whatsapp} /></div>
          </div>
          <label>Días de atención</label>
          <div className="dias">{[1, 2, 3, 4, 5, 6, 0].map((x) => <label key={x}><input type="checkbox" name="dias" value={x} defaultChecked={d.dias.includes(x)} />{DIAS[x]}</label>)}</div>
          <label htmlFor="auto">Respuesta automática fuera de horario</label><textarea id="auto" name="auto" defaultValue={d.autoRespuesta} />
          <div className="actions"><button className="btn">Guardar</button></div>
        </Formulario>
      </section>
    </div>
  );
}
