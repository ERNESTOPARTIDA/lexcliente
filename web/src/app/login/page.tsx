import Link from "next/link";
import { redirect } from "next/navigation";
import { usuarioActual } from "@/lib/auth";
import { Formulario } from "@/components/Formulario";
import { iniciarSesion } from "../acciones";

export default async function Login() {
  const u = await usuarioActual();
  if (u) redirect(u.rol === "abogado" ? "/panel" : "/mi-caso");
  return (
    <div className="auth card">
      <h2>Inicia sesión</h2>
      <Formulario action={iniciarSesion}>
        <label htmlFor="email">Correo electrónico</label>
        <input id="email" name="email" type="email" required autoComplete="email" />
        <label htmlFor="password">Contraseña</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" />
        <div className="actions"><button className="btn">Entrar</button></div>
      </Formulario>
      <p className="note">¿Primera vez? <Link href="/registro">Registra tu consulta</Link> y se creará tu cuenta.</p>
    </div>
  );
}
