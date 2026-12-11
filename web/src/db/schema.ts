import { pgTable, pgEnum, serial, integer, text, timestamp, boolean, jsonb, customType, index } from "drizzle-orm/pg-core";

const bytea = customType<{ data: Buffer }>({ dataType: () => "bytea" });

export const rolEnum = pgEnum("rol", ["cliente", "abogado"]);
export const autorEnum = pgEnum("autor", ["cliente", "abogado", "auto"]);

export const usuarios = pgTable("usuarios", {
  id: serial("id").primaryKey(),
  nombre: text("nombre").notNull(),
  email: text("email").notNull().unique(),
  telefono: text("telefono").notNull().default(""),
  passwordHash: text("password_hash").notNull(),
  rol: rolEnum("rol").notNull().default("cliente"),
  avisoPrivacidadAt: timestamp("aviso_privacidad_at", { withTimezone: true }),
  creado: timestamp("creado", { withTimezone: true }).notNull().defaultNow(),
});

export const sesiones = pgTable("sesiones", {
  id: text("id").primaryKey(), // hash SHA-256 del token de la cookie
  usuarioId: integer("usuario_id").notNull().references(() => usuarios.id, { onDelete: "cascade" }),
  expira: timestamp("expira", { withTimezone: true }).notNull(),
});

export const despacho = pgTable("despacho", {
  id: integer("id").primaryKey().default(1),
  nombre: text("nombre").notNull(),
  whatsapp: text("whatsapp").notNull().default(""),
  inicio: text("inicio").notNull().default("09:00"),
  fin: text("fin").notNull().default("18:00"),
  dias: jsonb("dias").$type<number[]>().notNull().default([1, 2, 3, 4, 5]),
  autoRespuesta: text("auto_respuesta").notNull().default(""),
  costoConsulta: integer("costo_consulta").notNull().default(800),
});

export const casos = pgTable("casos", {
  id: serial("id").primaryKey(),
  clienteId: integer("cliente_id").notNull().references(() => usuarios.id, { onDelete: "cascade" }),
  area: text("area").notNull(),
  descripcion: text("descripcion").notNull().default(""),
  respuestas: jsonb("respuestas").$type<{ p: string; r: string }[]>().notNull().default([]),
  etapa: integer("etapa").notNull().default(0),
  citaFecha: text("cita_fecha"),
  citaHora: text("cita_hora"),
  citaModo: text("cita_modo"),
  honorarios: integer("honorarios").notNull().default(0),
  pagado: integer("pagado").notNull().default(0),
  audienciaFecha: text("audiencia_fecha"),
  audienciaTipo: text("audiencia_tipo"),
  encuestaCal: integer("encuesta_cal"),
  encuestaCom: text("encuesta_com"),
  encuestaAt: timestamp("encuesta_at", { withTimezone: true }),
  creado: timestamp("creado", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("casos_cliente_idx").on(t.clienteId)]);

export const eventos = pgTable("eventos", {
  id: serial("id").primaryKey(),
  casoId: integer("caso_id").notNull().references(() => casos.id, { onDelete: "cascade" }),
  etapa: integer("etapa").notNull(),
  nota: text("nota").notNull().default(""),
  creado: timestamp("creado", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("eventos_caso_idx").on(t.casoId)]);

export const documentos = pgTable("documentos", {
  id: serial("id").primaryKey(),
  casoId: integer("caso_id").notNull().references(() => casos.id, { onDelete: "cascade" }),
  nombre: text("nombre").notNull(),
  recibido: boolean("recibido").notNull().default(false),
  archivoNombre: text("archivo_nombre"),
  archivoTipo: text("archivo_tipo"),
  archivoDatos: bytea("archivo_datos"),
  subido: timestamp("subido", { withTimezone: true }),
}, (t) => [index("documentos_caso_idx").on(t.casoId)]);

export const mensajes = pgTable("mensajes", {
  id: serial("id").primaryKey(),
  casoId: integer("caso_id").notNull().references(() => casos.id, { onDelete: "cascade" }),
  autor: autorEnum("autor").notNull(),
  texto: text("texto").notNull(),
  creado: timestamp("creado", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("mensajes_caso_idx").on(t.casoId)]);

export const avisos = pgTable("avisos", {
  id: serial("id").primaryKey(),
  casoId: integer("caso_id").notNull().references(() => casos.id, { onDelete: "cascade" }),
  texto: text("texto").notNull(),
  creado: timestamp("creado", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("avisos_caso_idx").on(t.casoId)]);

export const pagos = pgTable("pagos", {
  id: serial("id").primaryKey(),
  casoId: integer("caso_id").notNull().references(() => casos.id, { onDelete: "cascade" }),
  monto: integer("monto").notNull(),
  concepto: text("concepto").notNull(),
  creado: timestamp("creado", { withTimezone: true }).notNull().defaultNow(),
});

export type Caso = typeof casos.$inferSelect;
export type Usuario = typeof usuarios.$inferSelect;
export type Despacho = typeof despacho.$inferSelect;
