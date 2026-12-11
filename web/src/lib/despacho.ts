import "server-only";
import { cache } from "react";
import { eq } from "drizzle-orm";
import { db, despacho } from "@/db";

export const getDespacho = cache(async () => {
  const r = await db.select().from(despacho).where(eq(despacho.id, 1)).limit(1);
  return r[0] ?? { id: 1, nombre: "Despacho", whatsapp: "", inicio: "09:00", fin: "18:00", dias: [1, 2, 3, 4, 5], autoRespuesta: "", costoConsulta: 800 };
});
