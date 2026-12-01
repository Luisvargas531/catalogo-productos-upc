"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { Alert, buttonStyles } from "@/components/ui";
import { ApiError } from "@/lib/api";

function LoginForm() {
  const { session, ready, login } = useAuth();
  const router = useRouter();
  const expired = useSearchParams().get("expired") === "1";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ username?: string; password?: string }>({});
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (ready && session) router.replace("/products");
  }, [ready, session, router]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const errors = {
      username: username.trim() ? undefined : "Ingrese su usuario",
      password: password ? undefined : "Ingrese su contraseña",
    };
    setFieldErrors(errors);
    setError(null);
    if (errors.username || errors.password) return;

    setSubmitting(true);
    try {
      await login(username.trim(), password);
      router.replace("/products");
    } catch (err) {
      setError(err instanceof ApiError || err instanceof Error ? err.message : "No se pudo iniciar sesión");
    } finally {
      setSubmitting(false);
    }
  }

  const input =
    "mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500";

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">Catálogo de Productos UPC</h1>
          <p className="mt-1 text-sm text-slate-500">Inicie sesión para continuar</p>
        </div>

        <form onSubmit={onSubmit} noValidate className="space-y-4 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          {expired && <Alert tone="warning">Su sesión expiró o no es válida. Inicie sesión nuevamente.</Alert>}
          {error && <Alert tone="error">{error}</Alert>}

          <div>
            <label htmlFor="username" className="text-sm font-medium text-slate-700">
              Usuario
            </label>
            <input
              id="username"
              type="email"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className={input}
              aria-invalid={!!fieldErrors.username}
              placeholder="usuario@prueba.local"
            />
            {fieldErrors.username && <p className="mt-1 text-xs text-red-600">{fieldErrors.username}</p>}
          </div>

          <div>
            <label htmlFor="password" className="text-sm font-medium text-slate-700">
              Contraseña
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={input}
              aria-invalid={!!fieldErrors.password}
            />
            {fieldErrors.password && <p className="mt-1 text-xs text-red-600">{fieldErrors.password}</p>}
          </div>

          <button type="submit" disabled={submitting} className={`${buttonStyles.primary} w-full`}>
            {submitting ? "Ingresando…" : "Iniciar sesión"}
          </button>
        </form>
      </div>
    </main>
  );
}

export default function LoginPage() {
  // useSearchParams requiere un límite de Suspense en Next.js 15.
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
