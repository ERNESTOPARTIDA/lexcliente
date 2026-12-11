import { gte } from "drizzle-orm";
import { db, casos } from "@/db";
import { usuarioActual } from "@/lib/auth";
import { getDespacho } from "@/lib/despacho";
import { diasHabiles, hoyMx } from "@/lib/formato";
import { Registro } from "./Registro";

export const dynamic = "force-dynamic";

export default async function PaginaRegistro() {
  const [u, d] = await Promise.all([usuarioActual(), getDespacho()]);
  const ocupados = await db.select({ f: casos.citaFecha, h: casos.citaHora }).from(casos).where(gte(casos.citaFecha, hoyMx()));
  return (
    <Registro
      dias={diasHabiles(8)}
      ocupados={ocupados.map((o) => `${o.f} ${o.h}`)}
      costo={d.costoConsulta}
      cliente={u?.rol === "cliente" ? u.nombre : null}
      bloqueado={u?.rol === "abogado"}
    />
  );
}
