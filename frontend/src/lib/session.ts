import type { Role, Session } from "./types";

/**
 * El PDF §7 exige guardar el token en localStorage. Riesgo y mitigaciones en DT-14:
 * React escapa la salida, no se usa dangerouslySetInnerHTML y el token expira.
 */
const TOKEN_KEY = "upc.accessToken";

interface JwtClaims {
  username?: string;
  role?: Role;
  exp?: number;
}

/**
 * Lee los claims SOLO para la interfaz (mostrar el usuario y ocultar botones).
 * La firma la valida la API: el Front nunca decide permisos reales.
 */
function decodeClaims(token: string): JwtClaims | null {
  try {
    const payload = token.split(".")[1];
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(
      Array.from(atob(base64), (c) => "%" + c.charCodeAt(0).toString(16).padStart(2, "0")).join(""),
    );
    return JSON.parse(json) as JwtClaims;
  } catch {
    return null;
  }
}

export function sessionFromToken(token: string): Session | null {
  const claims = decodeClaims(token);
  if (!claims?.username || (claims.role !== "admin" && claims.role !== "manager")) return null;
  return {
    token,
    username: claims.username,
    role: claims.role,
    expiresAt: claims.exp ? claims.exp * 1000 : null,
  };
}

export function isExpired(session: Session): boolean {
  return session.expiresAt !== null && session.expiresAt <= Date.now();
}

export function loadSession(): Session | null {
  if (typeof window === "undefined") return null;
  const token = window.localStorage.getItem(TOKEN_KEY);
  if (!token) return null;
  const session = sessionFromToken(token);
  if (!session || isExpired(session)) {
    window.localStorage.removeItem(TOKEN_KEY);
    return null;
  }
  return session;
}

export function getToken(): string | null {
  return typeof window === "undefined" ? null : window.localStorage.getItem(TOKEN_KEY);
}

export function saveToken(token: string): void {
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  window.localStorage.removeItem(TOKEN_KEY);
}
