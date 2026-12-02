import { expect, test, type Page } from "@playwright/test";

const SHOTS = "../ia/evidencias/capturas";
const ADMIN = { user: "admin@prueba.local", pass: "Admin123!" };
const MANAGER = { user: "manager@prueba.local", pass: "Manager123!" };

async function login(page: Page, { user, pass }: { user: string; pass: string }) {
  await page.goto("/login");
  await page.getByLabel("Usuario").fill(user);
  await page.getByLabel("Contraseña").fill(pass);
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  await expect(page).toHaveURL(/\/products$/);
  await expect(page.locator("tbody tr").first()).toBeVisible();
}

/** Falla la prueba si la consola del navegador registra errores. */
function trackConsoleErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (msg) => {
    // Los 4xx esperados (p. ej. login inválido) aparecen como "Failed to load resource".
    if (msg.type() === "error" && !msg.text().includes("Failed to load resource")) errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(err.message));
  return errors;
}

test("HU-03: login inválido muestra error genérico y no guarda token", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  await expect(page.getByText("Ingrese su usuario")).toBeVisible();
  await page.getByLabel("Usuario").fill(ADMIN.user);
  await page.getByLabel("Contraseña").fill("incorrecta");
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  await expect(page.getByText("Usuario o contraseña incorrectos")).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("upc.accessToken"))).toBeNull();
  await page.screenshot({ path: `${SHOTS}/01-login-error.png` });
});

test("HU-02/HU-03: admin inicia sesión, ve el catálogo y la sesión persiste al recargar", async ({ page }) => {
  const errors = trackConsoleErrors(page);
  await login(page, ADMIN);
  for (const h of ["UpcDescription", "UpcCode", "Categoría", "SubCategoría", "Fecha de alta", "Fecha de modificación"]) {
    await expect(page.getByRole("columnheader", { name: h, exact: true })).toBeVisible();
  }
  expect(await page.locator("tbody tr").count()).toBeGreaterThanOrEqual(100);
  await expect(page.getByRole("link", { name: "Nuevo producto" })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("upc.accessToken"))).toMatch(/^eyJ/);
  await page.screenshot({ path: `${SHOTS}/02-listado-admin.png`, fullPage: false });

  await page.reload();
  await expect(page).toHaveURL(/\/products$/);
  await expect(page.locator("tbody tr").first()).toBeVisible();

  await page.getByPlaceholder("Buscar por descripción").fill("010433218194");
  await expect(page.locator("tbody tr")).toHaveCount(1);
  await page.getByRole("link", { name: "Ver" }).click();
  await expect(page.getByText("UPC 010433218194")).toBeVisible();
  await expect(page.getByText("Agua Mineral 1.5L", { exact: true }).first()).toBeVisible();
  await page.screenshot({ path: `${SHOTS}/03-detalle.png` });
  expect(errors).toEqual([]);
});

test("HU-02: crear, validar, editar y eliminar un producto (admin)", async ({ page }) => {
  const errors = trackConsoleErrors(page);
  const upc = "9" + String(Date.now()).slice(-11);
  await login(page, ADMIN);
  await page.getByRole("link", { name: "Nuevo producto" }).click();

  // Campos obligatorios (validación del Front)
  await page.getByRole("button", { name: "Crear producto" }).click();
  await expect(page.getByText("El UpcCode es obligatorio")).toBeVisible();
  await expect(page.getByText("La categoría es obligatoria")).toBeVisible();
  await expect(page.getByText("La subcategoría es obligatoria")).toBeVisible();
  await page.screenshot({ path: `${SHOTS}/04-formulario-validaciones.png` });

  // HU-E3: subcategorías dependientes y limpieza al cambiar de categoría
  const sub = page.locator("#subCategoryCode");
  await expect(sub).toBeDisabled();
  await page.locator("#categoryCode").selectOption("LAC");
  await expect(sub.locator("option")).toHaveText(["Seleccione una subcategoría", "LAC-LEC", "LAC-QUE", "LAC-YOG"]);
  await sub.selectOption("LAC-YOG");
  await page.locator("#categoryCode").selectOption("BEB");
  await expect(sub).toHaveValue("");
  await sub.selectOption("BEB-JUG");

  // HU-02 #5: UPC duplicado detectado antes de guardar
  await page.locator("#upcCode").fill("010433218194");
  await page.getByRole("button", { name: "Crear producto" }).click();
  await expect(page.getByText(/El UpcCode 010433218194 ya existe/)).toBeVisible();
  await page.screenshot({ path: `${SHOTS}/05-upc-duplicado.png` });

  // Crear
  await page.locator("#upcCode").fill(upc);
  await page.locator("#upcDescription").fill("Producto E2E Playwright");
  await page.getByRole("button", { name: "Crear producto" }).click();
  await expect(page.getByText("Producto creado correctamente.")).toBeVisible();
  await page.getByPlaceholder("Buscar por descripción").fill(upc);
  const row = page.locator("tbody tr");
  await expect(row).toHaveCount(1);
  await expect(row).toContainText("Producto E2E Playwright");
  await expect(row).toContainText("BEB-JUG");
  await page.screenshot({ path: `${SHOTS}/06-creado.png` });

  // Editar
  await row.getByRole("link", { name: "Editar" }).click();
  await expect(page.locator("#upcCode")).toHaveValue(upc);
  await page.locator("#upcDescription").fill("Producto E2E Editado");
  await page.getByRole("button", { name: "Guardar cambios" }).click();
  await expect(page.getByText("Producto actualizado correctamente.")).toBeVisible();
  await page.getByPlaceholder("Buscar por descripción").fill(upc);
  await expect(page.locator("tbody tr")).toContainText("Producto E2E Editado");

  // Eliminar con confirmación
  await page.locator("tbody tr").getByRole("button", { name: "Eliminar" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Producto E2E Editado");
  await page.screenshot({ path: `${SHOTS}/07-confirmar-eliminar.png` });
  await dialog.getByRole("button", { name: "Eliminar" }).click();
  await expect(page.getByText(/eliminado\./)).toBeVisible();
  await expect(page.getByText("Ningún producto coincide con la búsqueda.")).toBeVisible();
  expect(errors).toEqual([]);
});

test("HU-04: el manager consulta pero no ve opciones de crear, editar ni eliminar", async ({ page }) => {
  await login(page, MANAGER);
  await expect(page.getByText("manager", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Nuevo producto" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Editar" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Eliminar" })).toHaveCount(0);
  await page.screenshot({ path: `${SHOTS}/08-listado-manager.png` });
  await page.locator("tbody tr").first().getByRole("link", { name: "Ver" }).click();
  await expect(page.getByText("Modificado por (ModifiedBy)")).toBeVisible();
  await page.goto("/products/new");
  await expect(page.getByText("solo permite consultar")).toBeVisible();
});

test("HU-03: cerrar sesión descarta el token y vuelve al login", async ({ page }) => {
  await login(page, ADMIN);
  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await expect(page).toHaveURL(/\/login$/);
  expect(await page.evaluate(() => localStorage.getItem("upc.accessToken"))).toBeNull();
  await page.goto("/products");
  await expect(page).toHaveURL(/\/login$/);
});

test("Sesión inválida: un token rechazado por la API redirige al login con aviso", async ({ page }) => {
  await page.goto("/login");
  // Token con formato válido, rol admin y sin expirar, pero firmado con otro secreto.
  await page.evaluate(() => {
    const b = (o: object) => btoa(JSON.stringify(o)).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
    const exp = Math.floor(Date.now() / 1000) + 3600;
    localStorage.setItem("upc.accessToken", `${b({ alg: "HS256", typ: "JWT" })}.${b({ sub: 1, username: "falso", role: "admin", exp })}.firma`);
  });
  await page.goto("/products");
  await expect(page).toHaveURL(/\/login\?expired=1$/);
  await expect(page.getByText("Su sesión expiró o no es válida")).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("upc.accessToken"))).toBeNull();
});

test("Responsive: el listado es usable en móvil", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await login(page, ADMIN);
  await expect(page.getByRole("button", { name: "Cerrar sesión" })).toBeVisible();
  await page.screenshot({ path: `${SHOTS}/09-movil.png` });
});

test("CORS (auditoría A-01): el Front abierto desde 127.0.0.1 consume la API", async ({ page }) => {
  await page.goto("http://127.0.0.1:3001/login");
  await page.getByLabel("Usuario").fill(ADMIN.user);
  await page.getByLabel("Contraseña").fill(ADMIN.pass);
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  await expect(page).toHaveURL(/127\.0\.0\.1:3001\/products$/);
  await expect(page.locator("tbody tr").first()).toBeVisible();
});
