"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/components/AuthProvider";
import { Spinner, buttonStyles } from "@/components/ui";

/** Navegación protegida: sin sesión se redirige al login. */
export default function ProductsLayout({ children }: { children: React.ReactNode }) {
  const { session, ready, logout, loginPath } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (ready && !session) router.replace(loginPath);
  }, [ready, session, router, loginPath]);

  if (!ready || !session) {
    return (
      <main className="mx-auto max-w-6xl px-4">
        <Spinner label="Verificando sesión…" />
      </main>
    );
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link href="/products" className="text-base font-semibold tracking-tight">
            Catálogo de Productos UPC
          </Link>
          <div className="flex items-center gap-3 text-sm">
            <span className="text-slate-600">{session.username}</span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                session.role === "admin" ? "bg-slate-900 text-white" : "bg-sky-100 text-sky-800"
              }`}
            >
              {session.role}
            </span>
            <button type="button" onClick={() => logout()} className={buttonStyles.secondary}>
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </div>
  );
}
