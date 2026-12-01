import { defineConfig } from "@playwright/test";

/**
 * Pruebas de navegador contra la aplicación real (Front :3001 → API :3000 → PostgreSQL).
 * Requisitos: API y Front levantados y carga inicial ejecutada.
 * Usa el navegador instalado en el sistema (Edge por defecto) para no descargar navegadores.
 * Cambie con PW_CHANNEL=chrome si lo prefiere.
 */
export default defineConfig({
  testDir: "./e2e",
  timeout: 30_000,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: process.env.FRONT_URL ?? "http://localhost:3001",
    channel: process.env.PW_CHANNEL ?? "msedge",
    headless: true,
    viewport: { width: 1280, height: 800 },
  },
});
