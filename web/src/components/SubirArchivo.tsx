"use client";
import { useActionState, useRef } from "react";
import type { Estado } from "@/app/acciones";

/** Botón que sube el archivo en cuanto el cliente lo elige. */
export function SubirArchivo({ action, etiqueta }: { action: (s: Estado, f: FormData) => Promise<Estado>; etiqueta: string }) {
  const [estado, enviar, pendiente] = useActionState(action, undefined);
  const form = useRef<HTMLFormElement>(null);
  return (
    <form ref={form} action={enviar}>
      <label className="up">{pendiente ? "Subiendo…" : etiqueta}
        <input type="file" name="archivo" accept="image/jpeg,image/png,image/webp,image/heic,application/pdf" onChange={() => form.current?.requestSubmit()} disabled={pendiente} />
      </label>
      {estado?.error && <span className="err" role="alert">{estado.error}</span>}
      {estado?.ok && <span className="okmsg" role="status">{estado.ok}</span>}
    </form>
  );
}
