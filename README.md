# LexCliente

Portal de atención al cliente para despachos de abogados. Prototipo en modo demostración.

## Qué incluye

- **Bienvenida** con los tres pasos del servicio y contacto por WhatsApp.
- **Registro y primera consulta**: formulario guiado por área (corporativo, administrativa, amparo, familiar, laboral, penal, civil, mercantil, financiera, agraria, comercio exterior, trámites legales, salud y tutela), agenda de cita y pago simulado.
- **Expediente digital**: etapas del caso, avisos, documentos por entregar con subida de foto o PDF, y estado de cuenta.
- **Mensajería** entre cliente y despacho, con horario de atención y respuesta automática.
- **Panel del abogado**: clientes, casos activos, agenda de audiencias, pagos pendientes, documentos, honorarios y satisfacción.
- **Encuesta de satisfacción** al cerrar cada caso.

## Cómo verlo

Es un solo archivo, `index.html`, sin dependencias que instalar. Ábrelo en el navegador o publícalo con GitHub Pages.

## Versión con base de datos

La carpeta [`web/`](web/) contiene la versión de producción con Next.js y PostgreSQL: cuentas de cliente y abogado, datos guardados y documentos reales. Las instrucciones están en [`web/README.md`](web/README.md).

## Importante

Esta versión es una demostración: los datos son de ejemplo, viven solo en el navegador de quien la usa y se pierden al cerrar la página. Los pagos son simulados. No uses este prototipo con información real de clientes.

La versión de producción está planeada con Next.js y PostgreSQL, inicio de sesión con verificación en dos pasos, almacenamiento cifrado de documentos y pagos con Stripe o Mercado Pago.
