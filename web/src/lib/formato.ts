export const TZ = "America/Mexico_City";

export const dinero = (n: number | null | undefined) => "$" + Number(n || 0).toLocaleString("es-MX") + " MXN";

/** Fecha local de México en formato AAAA-MM-DD. */
export function hoyMx(d = new Date()) {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(d);
  const v = (t: string) => p.find((x) => x.type === t)!.value;
  return `${v("year")}-${v("month")}-${v("day")}`;
}

export function fecha(s: string | null | undefined) {
  if (!s) return "—";
  const [y, m, d] = s.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12)).toLocaleDateString("es-MX", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
}

export const fechaHora = (d: Date | string | null | undefined) =>
  d ? new Date(d).toLocaleString("es-MX", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: TZ }) : "—";

export const estrellas = (n: number) => "★".repeat(n) + "☆".repeat(5 - n);

/** ¿Está el despacho en horario de atención ahora (hora de México)? */
export function enHorario(c: { inicio: string; fin: string; dias: number[] }, d = new Date()) {
  const p = new Intl.DateTimeFormat("en-US", { timeZone: TZ, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d);
  const v = (t: string) => p.find((x) => x.type === t)!.value;
  const dia = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(v("weekday"));
  const hm = `${v("hour")}:${v("minute")}`;
  return c.dias.includes(dia) && hm >= c.inicio && hm < c.fin;
}

/** Próximos días hábiles (lunes a viernes) a partir de mañana. */
export function diasHabiles(n: number) {
  const out: string[] = [];
  const [y, m, d] = hoyMx().split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d, 12));
  while (out.length < n) {
    t.setUTCDate(t.getUTCDate() + 1);
    const w = t.getUTCDay();
    if (w > 0 && w < 6) out.push(t.toISOString().slice(0, 10));
  }
  return out;
}
