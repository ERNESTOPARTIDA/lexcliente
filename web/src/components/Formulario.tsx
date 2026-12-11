"use client";
import { useActionState, useEffect, useRef } from "react";
import type { Estado } from "@/app/acciones";

/** Formulario que llama a una acción del servidor y muestra su error o confirmación. */
export function Formulario({ action, children, className, reset = true }: {
  action: (s: Estado, f: FormData) => Promise<Estado>;
  children: React.ReactNode;
  className?: string;
  reset?: boolean;
}) {
  const [estado, enviar, pendiente] = useActionState(action, undefined);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (estado?.ok && reset) ref.current?.reset(); }, [estado, reset]);
  return (
    <form ref={ref} action={enviar} className={className} aria-busy={pendiente}>
      {children}
      {estado?.error && <p className="err" role="alert">{estado.error}</p>}
      {estado?.ok && estado.ok !== "enviado" && <p className="okmsg" role="status">{estado.ok}</p>}
    </form>
  );
}
