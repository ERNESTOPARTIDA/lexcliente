import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db, casos } from "@/db";
import { requerirUsuario } from "@/lib/auth";
import { area, ETAPAS } from "@/lib/constantes";
import { fechaHora } from "@/lib/formato";

export default async function MisCasos() {
  const u = await requerirUsuario("cliente");
  const lista = await db.select().from(casos).where(eq(casos.clienteId, u.id)).orderBy(desc(casos.creado));
  if (lista.length === 1) redirect(`/mi-caso/${lista[0].id}`);
  return (
    <div className="stack">
      <div className="dhead"><h2>Tus casos</h2><Link className="btn" href="/registro">Nueva consulta</Link></div>
      {lista.length === 0 && <p className="empty">Todavía no tienes casos. Registra tu primera consulta.</p>}
      <ul className="list">
        {lista.map((c) => (
          <li key={c.id}><Link href={`/mi-caso/${c.id}`}><strong>{area(c.area).t}</strong><span className="tag">{ETAPAS[c.etapa]}</span><small>Desde {fechaHora(c.creado)}</small></Link></li>
        ))}
      </ul>
    </div>
  );
}
