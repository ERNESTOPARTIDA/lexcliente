# LexCliente: versión Next.js + PostgreSQL

Portal de atención al cliente para despachos de abogados, con cuentas reales y datos guardados en PostgreSQL.

## Qué hace

**Cliente**
- Registro guiado por área (13 áreas, con preguntas y documentos propios de cada una) que crea su cuenta.
- Agenda de la primera consulta sin choques de horario y pago de la consulta (simulado por ahora).
- Expediente: etapa del caso, línea de tiempo, avisos, estado de cuenta.
- Subida de documentos (foto o PDF, máximo 10 MB) guardados en la base de datos.
- Mensajes con el despacho, con respuesta automática fuera de horario.
- Encuesta de satisfacción al cerrar el caso.

**Abogado**
- Panel con casos, consultas nuevas, agenda de citas y audiencias, pagos pendientes y satisfacción.
- Búsqueda y filtros de casos.
- Avance de etapas con nota (el cliente recibe un aviso), audiencias, documentos (ver, marcar recibido, solicitar otros), honorarios y pagos.
- Configuración del despacho: nombre, horario, días, costo de la consulta, WhatsApp y respuesta automática.

**Seguridad**
- Contraseñas con bcrypt; sesiones en la base de datos con cookie `httpOnly` (el token se guarda como hash).
- Cada acción revisa el rol y que el caso pertenezca al cliente. Un cliente no puede ver casos ni documentos de otro.
- Aceptación del aviso de privacidad registrada con fecha.

## Tecnología

Next.js 15 (App Router, Server Actions), TypeScript, Drizzle ORM y PostgreSQL. Sin servicios externos obligatorios.

## Ponerlo en marcha

Necesitas Node.js 20 o superior y una base PostgreSQL (por ejemplo Neon, Supabase o Railway; todas tienen plan gratuito).

```bash
cd web
npm install
cp .env.example .env        # y llena DATABASE_URL y los datos del abogado
npm run db:migrate          # crea las tablas
npm run db:seed             # crea el despacho y la cuenta del abogado
npm run dev                 # abre http://localhost:3000
```

Entra al panel en `/login` con el correo y la contraseña de abogado que pusiste en `.env`.

## Publicarlo en internet (Vercel)

1. Crea la base en Neon (neon.tech) y copia su cadena de conexión.
2. En vercel.com, importa este repositorio y en "Root Directory" elige `web`.
3. En "Environment Variables" agrega `DATABASE_URL`.
4. Desde tu computadora, con esa misma `DATABASE_URL` en `.env`, corre `npm run db:migrate` y `npm run db:seed`.
5. Haz clic en Deploy.

## Pendiente antes de recibir clientes reales

- **Pagos:** conectar Mercado Pago o Stripe en `registrarConsulta` (`src/app/acciones.ts`); hoy el pago se registra sin cobrar.
- **Facturación CFDI** con un PAC.
- **Verificación en dos pasos** y recuperación de contraseña por correo.
- **Aviso de privacidad** completo del despacho (texto legal y enlace).
- **Archivos grandes:** si el volumen crece, mover los documentos de la base a almacenamiento cifrado (por ejemplo S3).
- **Notificaciones** por correo o WhatsApp cuando el despacho actualiza un caso.
