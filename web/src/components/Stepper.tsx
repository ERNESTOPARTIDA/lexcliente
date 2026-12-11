import { ETAPAS } from "@/lib/constantes";

export function Stepper({ etapa }: { etapa: number }) {
  return (
    <ol className="steps">
      {ETAPAS.map((x, i) => <li key={x} className={i < etapa ? "done" : i === etapa ? "cur" : ""}>{x}</li>)}
    </ol>
  );
}
