"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, onUnauthorized } from "@/lib/api";
import { clearToken, loadSession, saveToken, sessionFromToken } from "@/lib/session";
import type { Session } from "@/lib/types";

interface AuthContextValue {
  session: Session | null;
  /** false hasta leer localStorage (evita parpadeos y redirecciones prematuras). */
  ready: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: (reason?: "expired") => void;
  /** Ruta de login a la que debe ir quien detecte que no hay sesión (conserva el aviso de expiración). */
  loginPath: string;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [loginPath, setLoginPath] = useState("/login");

  useEffect(() => {
    setSession(loadSession());
    setReady(true);
  }, []);

  const logout = useCallback(
    (reason?: "expired") => {
      clearToken(); // HU-03 #6: el token se descarta.
      const path = reason === "expired" ? "/login?expired=1" : "/login";
      setLoginPath(path);
      setSession(null);
      router.replace(path);
    },
    [router],
  );

  // Cualquier 401 de la API (token expirado o inválido) cierra la sesión.
  useEffect(() => {
    onUnauthorized(() => logout("expired"));
    return () => onUnauthorized(null);
  }, [logout]);

  const login = useCallback(async (username: string, password: string) => {
    const { accessToken } = await api.login(username, password);
    const next = sessionFromToken(accessToken);
    if (!next) throw new Error("La API devolvió un token no reconocido");
    saveToken(accessToken);
    setLoginPath("/login");
    setSession(next);
  }, []);

  const value = useMemo(
    () => ({ session, ready, login, logout, loginPath }),
    [session, ready, login, logout, loginPath],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return ctx;
}
