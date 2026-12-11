// Crea la configuración del despacho y la cuenta del abogado. Se puede correr varias veces.
import pg from "pg";
import bcrypt from "bcryptjs";

const { DATABASE_URL, ABOGADO_NOMBRE, ABOGADO_EMAIL, ABOGADO_PASSWORD, DESPACHO_NOMBRE, DESPACHO_WHATSAPP } = process.env;
if (!DATABASE_URL || !ABOGADO_EMAIL || !ABOGADO_PASSWORD) {
  console.error("Faltan DATABASE_URL, ABOGADO_EMAIL o ABOGADO_PASSWORD en .env");
  process.exit(1);
}
if (ABOGADO_PASSWORD.length < 10) {
  console.error("Usa una contraseña de al menos 10 caracteres para el abogado.");
  process.exit(1);
}

const client = new pg.Client({ connectionString: DATABASE_URL });
await client.connect();
await client.query(
  `insert into despacho (id, nombre, whatsapp, auto_respuesta) values (1, $1, $2, $3)
   on conflict (id) do update set nombre = excluded.nombre, whatsapp = excluded.whatsapp`,
  [DESPACHO_NOMBRE || "Despacho", (DESPACHO_WHATSAPP || "").replace(/\D/g, ""),
   "Gracias por tu mensaje. Nuestro horario de atención es de lunes a viernes de 9:00 a 18:00; te responderemos en cuanto abramos."]
);
const hash = await bcrypt.hash(ABOGADO_PASSWORD, 12);
await client.query(
  `insert into usuarios (nombre, email, password_hash, rol) values ($1, $2, $3, 'abogado')
   on conflict (email) do update set password_hash = excluded.password_hash, rol = 'abogado', nombre = excluded.nombre`,
  [ABOGADO_NOMBRE || "Abogado", ABOGADO_EMAIL.toLowerCase(), hash]
);
await client.end();
console.log(`Listo: despacho configurado y cuenta de abogado ${ABOGADO_EMAIL.toLowerCase()}.`);
