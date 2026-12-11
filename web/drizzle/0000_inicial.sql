CREATE TYPE "public"."autor" AS ENUM('cliente', 'abogado', 'auto');--> statement-breakpoint
CREATE TYPE "public"."rol" AS ENUM('cliente', 'abogado');--> statement-breakpoint
CREATE TABLE "avisos" (
	"id" serial PRIMARY KEY NOT NULL,
	"caso_id" integer NOT NULL,
	"texto" text NOT NULL,
	"creado" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "casos" (
	"id" serial PRIMARY KEY NOT NULL,
	"cliente_id" integer NOT NULL,
	"area" text NOT NULL,
	"descripcion" text DEFAULT '' NOT NULL,
	"respuestas" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"etapa" integer DEFAULT 0 NOT NULL,
	"cita_fecha" text,
	"cita_hora" text,
	"cita_modo" text,
	"honorarios" integer DEFAULT 0 NOT NULL,
	"pagado" integer DEFAULT 0 NOT NULL,
	"audiencia_fecha" text,
	"audiencia_tipo" text,
	"encuesta_cal" integer,
	"encuesta_com" text,
	"encuesta_at" timestamp with time zone,
	"creado" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "despacho" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"nombre" text NOT NULL,
	"whatsapp" text DEFAULT '' NOT NULL,
	"inicio" text DEFAULT '09:00' NOT NULL,
	"fin" text DEFAULT '18:00' NOT NULL,
	"dias" jsonb DEFAULT '[1,2,3,4,5]'::jsonb NOT NULL,
	"auto_respuesta" text DEFAULT '' NOT NULL,
	"costo_consulta" integer DEFAULT 800 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "documentos" (
	"id" serial PRIMARY KEY NOT NULL,
	"caso_id" integer NOT NULL,
	"nombre" text NOT NULL,
	"recibido" boolean DEFAULT false NOT NULL,
	"archivo_nombre" text,
	"archivo_tipo" text,
	"archivo_datos" "bytea",
	"subido" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "eventos" (
	"id" serial PRIMARY KEY NOT NULL,
	"caso_id" integer NOT NULL,
	"etapa" integer NOT NULL,
	"nota" text DEFAULT '' NOT NULL,
	"creado" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "mensajes" (
	"id" serial PRIMARY KEY NOT NULL,
	"caso_id" integer NOT NULL,
	"autor" "autor" NOT NULL,
	"texto" text NOT NULL,
	"creado" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pagos" (
	"id" serial PRIMARY KEY NOT NULL,
	"caso_id" integer NOT NULL,
	"monto" integer NOT NULL,
	"concepto" text NOT NULL,
	"creado" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sesiones" (
	"id" text PRIMARY KEY NOT NULL,
	"usuario_id" integer NOT NULL,
	"expira" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "usuarios" (
	"id" serial PRIMARY KEY NOT NULL,
	"nombre" text NOT NULL,
	"email" text NOT NULL,
	"telefono" text DEFAULT '' NOT NULL,
	"password_hash" text NOT NULL,
	"rol" "rol" DEFAULT 'cliente' NOT NULL,
	"aviso_privacidad_at" timestamp with time zone,
	"creado" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "usuarios_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "avisos" ADD CONSTRAINT "avisos_caso_id_casos_id_fk" FOREIGN KEY ("caso_id") REFERENCES "public"."casos"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "casos" ADD CONSTRAINT "casos_cliente_id_usuarios_id_fk" FOREIGN KEY ("cliente_id") REFERENCES "public"."usuarios"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "documentos" ADD CONSTRAINT "documentos_caso_id_casos_id_fk" FOREIGN KEY ("caso_id") REFERENCES "public"."casos"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "eventos" ADD CONSTRAINT "eventos_caso_id_casos_id_fk" FOREIGN KEY ("caso_id") REFERENCES "public"."casos"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mensajes" ADD CONSTRAINT "mensajes_caso_id_casos_id_fk" FOREIGN KEY ("caso_id") REFERENCES "public"."casos"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pagos" ADD CONSTRAINT "pagos_caso_id_casos_id_fk" FOREIGN KEY ("caso_id") REFERENCES "public"."casos"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sesiones" ADD CONSTRAINT "sesiones_usuario_id_usuarios_id_fk" FOREIGN KEY ("usuario_id") REFERENCES "public"."usuarios"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "avisos_caso_idx" ON "avisos" USING btree ("caso_id");--> statement-breakpoint
CREATE INDEX "casos_cliente_idx" ON "casos" USING btree ("cliente_id");--> statement-breakpoint
CREATE INDEX "documentos_caso_idx" ON "documentos" USING btree ("caso_id");--> statement-breakpoint
CREATE INDEX "eventos_caso_idx" ON "eventos" USING btree ("caso_id");--> statement-breakpoint
CREATE INDEX "mensajes_caso_idx" ON "mensajes" USING btree ("caso_id");