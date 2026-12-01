"use client";

import { useAuth } from "./AuthProvider";
import { Alert } from "./ui";

/**
 * Oculta contenido de administración al rol manager (HU-04 #3).
 * Es solo UX: la autorización real la aplica la API con 403 (HU-04 DoD).
 */
export function AdminOnly({ children }: { children: React.ReactNode }) {
  const { session } = useAuth();
  if (session?.role !== "admin") {
    return <Alert tone="warning">Su rol ({session?.role}) solo permite consultar productos.</Alert>;
  }
  return <>{children}</>;
}
