export type Area = { k: string; t: string; d: string; q: string[]; aviso?: string };

export const AREAS: Area[] = [
  {k:'corporativo', t:'Corporativo', d:'Constitución de empresas, asambleas, contratos, cumplimiento', q:['¿Ya existe la empresa o quieres constituir una nueva?','¿Cuántos socios o accionistas participan?','¿Qué necesitas: constitución, asamblea, contratos, cumplimiento u otro?']},
  {k:'administrativa', t:'Administrativa', d:'Multas, clausuras, licencias, permisos, juicio de nulidad', q:['¿Qué dependencia o autoridad está involucrada (federal, estatal o municipal)?','¿Qué resolución, multa o trámite quieres impugnar o resolver?','¿En qué fecha te notificaron?']},
  {k:'amparo', t:'Amparo', d:'Actos de autoridad que violan tus derechos, suspensión del acto', q:['¿Qué autoridad emitió el acto que reclamas?','¿En qué consiste el acto (orden, resolución, multa, detención, clausura)?','¿En qué fecha te notificaron o te enteraste del acto?','¿El acto ya se ejecutó o está por ejecutarse?'], aviso:'Plazo general para promover el amparo: 15 días hábiles desde que te notificaron o te enteraste del acto (art. 17 de la Ley de Amparo). Si el acto está por ejecutarse, indícalo para valorar la suspensión.'},
  {k:'familiar', t:'Familiar', d:'Divorcio, pensión alimenticia, custodia, sucesiones', q:['¿Hay hijos menores involucrados?','¿Ya existe algún juicio iniciado?']},
  {k:'laboral', t:'Laboral', d:'Despido, finiquito, liquidación, prestaciones', q:['¿Sigues trabajando en la empresa?','¿Cuándo terminó o cambió la relación laboral?']},
  {k:'penal', t:'Penal', d:'Denuncias, defensa, carpetas de investigación', q:['¿Eres la persona denunciante o la investigada?','¿Hay una carpeta de investigación abierta?']},
  {k:'civil', t:'Civil', d:'Arrendamiento, contratos, daños, propiedad', q:['¿Cuál es el monto aproximado en disputa?','¿Existe un contrato firmado?']},
  {k:'mercantil', t:'Mercantil', d:'Cobranza, pagarés, sociedades, facturas', q:['¿Actúas como empresa o persona física?','¿Cuál es el monto del adeudo?']},
  {k:'financiera', t:'Financiera', d:'Financiamiento, crédito, mercados de capitales, deuda', q:['¿Buscas obtener financiamiento o resolver un problema con uno existente?','¿Con qué institución o inversionista se relaciona el asunto?','¿Cuál es el monto aproximado de la operación?']},
  {k:'agraria', t:'Agraria', d:'Propiedades ejidales, certificados agrarios, dominio pleno, subdivisión de predios', q:['¿En qué ejido o comunidad está la propiedad?','¿Qué documento tienes hoy (certificado parcelario, constancia de posesión, otro)?','¿Hay un conflicto con familiares u otras personas?','¿Qué buscas: dominio pleno, sucesión, división o fusión de predios?']},
  {k:'comercioext', t:'Comercio exterior', d:'Importación, exportación, aduanas, disputas comerciales internacionales', q:['¿Importas, exportas o ambas?','¿Qué mercancía y con qué país operas?','¿El asunto es una revisión o embargo aduanal, una disputa con un socio comercial u otro?']},
  {k:'tramites', t:'Trámites legales', d:'Pasaporte, poderes desde el extranjero, rectificación de nombre, herencias', q:['¿Qué trámite necesitas?','¿Vives actualmente en México o en el extranjero?','¿Para cuándo lo necesitas resuelto?']},
  {k:'salud', t:'Salud y tutela', d:'Tutelas y cuidadores para menores, adultos mayores o personas que no pueden valerse por sí mismas', q:['¿Para quién es la tutela o el cuidado (menor, adulto mayor, otra persona)?','¿Cuál es tu relación con esa persona?','¿Hay otros familiares involucrados o en desacuerdo?']}
];

export const DOCS: Record<string, string[]> = {
  familiar:['INE','Comprobante de domicilio','Acta de matrimonio','Actas de nacimiento de los hijos'],
  laboral:['INE','Comprobante de domicilio','Contrato laboral','Recibos de nómina'],
  penal:['INE','Comprobante de domicilio','Copia de la denuncia o carpeta'],
  civil:['INE','Comprobante de domicilio','Contrato o documentos del asunto'],
  mercantil:['INE','Acta constitutiva o RFC','Facturas o pagarés'],
  amparo:['INE','Comprobante de domicilio','Copia del acto reclamado o de su notificación','Documentos que acrediten tu interés en el asunto'],
  administrativa:['INE','Comprobante de domicilio','Resolución, multa u oficio de la autoridad','Constancia o cédula de notificación'],
  financiera:['INE','Acta constitutiva o RFC','Estados financieros recientes','Contratos de crédito o de inversión'],
  agraria:['INE','Comprobante de domicilio','Certificado parcelario o constancia de posesión','Acta de nacimiento (si se trata de una sucesión)'],
  comercioext:['INE','Acta constitutiva o RFC','Pedimentos y facturas de comercio exterior','Contratos con proveedores o clientes del extranjero'],
  tramites:['INE o pasaporte','Acta de nacimiento','Comprobante de domicilio','Documentos del trámite (poder, sentencia, testamento)'],
  salud:['INE','Acta de nacimiento de la persona a tutelar','Comprobante de domicilio','Constancias médicas que describan su situación'],
  corporativo:['INE de los socios','RFC de los socios','Acta constitutiva (si ya existe)','Comprobante de domicilio fiscal']
};

export const ETAPAS = ["Primera consulta", "Contratación", "Demanda presentada", "Audiencia", "Sentencia", "Caso cerrado"];
export const SLOTS = ["10:00", "11:00", "12:00", "13:00", "16:00", "17:00"];
export const MODOS = ["Presencial", "Videollamada"];
export const DIAS = ["D", "L", "M", "M", "J", "V", "S"];

export const area = (k: string) => AREAS.find((a) => a.k === k) ?? AREAS[0];
