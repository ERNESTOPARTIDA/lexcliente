import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { Logo } from "@/components/Logo";
import { usuarioActual } from "@/lib/auth";
import { getDespacho } from "@/lib/despacho";
import { salir } from "./acciones";

export const metadata: Metadata = {
  title: "LexCliente",
  description: "Portal de atención al cliente: consultas, expediente, documentos y mensajes con tu abogado.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [u, d] = await Promise.all([usuarioActual(), getDespacho()]);
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Mulish:wght@600;700;800&family=Lato:wght@400;700&display=swap" />
      </head>
      <body>
        <header className="top">
          <div className="wrap">
            <Link href="/" className="brand">
              <Logo />
              <div><h1>LexCliente</h1><p>{d.nombre}</p></div>
            </Link>
            <nav className="nav" aria-label="Cuenta">
              {u ? (
                <>
                  <Link href={u.rol === "abogado" ? "/panel" : "/mi-caso"}>{u.rol === "abogado" ? "Panel del abogado" : "Mis casos"}</Link>
                  <form action={salir}><button>Salir</button></form>
                </>
              ) : (
                <>
                  <Link href="/registro">Nueva consulta</Link>
                  <Link href="/login">Iniciar sesión</Link>
                </>
              )}
            </nav>
          </div>
        </header>
        <main><div className="wrap">{children}</div></main>
      </body>
    </html>
  );
}
