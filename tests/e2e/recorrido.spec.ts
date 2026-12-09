import { expect, test, type Page } from "@playwright/test";

// Recorre el flujo obligatorio de NEXO en tu app, contra la API docente real:
// ingresar → formar un equipo → guardarlo → recargar y recuperarlo → editarlo → eliminarlo.
//
// Ejecución (guía completa en /guias/nexo-prueba-recorrido.md):
// NEXO_URL=https://tu-app.vercel.app NEXO_ALIAS=tu_alias NEXO_CLAVE=tu-clave npx playwright test
//
// La prueba busca botones, enlaces y campos por su nombre accesible, como lo haría
// un lector de pantalla. Si tu interfaz usa otros textos, cámbialos SOLO en este objeto.
const textos = {
  ingresar: /^ingresar$/i, // botón del formulario de acceso
  salir: /^salir$/i,
  alias: /alias/i, // etiqueta del campo
  clave: /clave|contraseña/i,
  reclutar: /reclutar/i, // botón de cada tarjeta de héroe
  nombreEquipo: /nombre del equipo/i, // etiqueta del campo en el panel
  guardarEquipo: /guardar equipo/i,
  equipoGuardado: /equipo guardado/i, // mensaje después de guardar (role="status")
  editar: /editar/i,
  guardarCambios: /guardar cambios/i,
  eliminar: /eliminar/i,
  confirmarEliminar: /^(eliminar|sí, eliminar|confirmar)$/i, // si tu app pide confirmación
};

const alias = process.env.NEXO_ALIAS;
const clave = process.env.NEXO_CLAVE;

async function ingresar(page: Page) {
  await page.goto("/ingresar");
  await page.getByLabel(textos.alias).fill(alias!);
  await page.getByLabel(textos.clave).fill(clave!);
  await page.getByRole("button", { name: textos.ingresar }).click();
  await expect(
    page.getByRole("button", { name: textos.salir }),
    "Después de ingresar debe verse un botón «Salir». Revisa iniciarSesion y el Context de sesión.",
  ).toBeVisible();
}

test("Campaña muestra en la sesión una misión aceptada que aún no está en el catálogo público", async ({ page }) => {
  const usuario = { id: 901, usuario: "coordinador_prueba", rol: "coordinador" };
  const mision = {
    id: 900001,
    nombre: "Operación de prueba local",
    lugarId: 1,
    presupuesto: 100,
    objetivo: 180,
    rolesRequeridos: ["Vanguardia"],
  };
  await page.route("**/auth/login", (route) =>
    route.fulfill({ json: { usuario, token: "token-prueba", expiraEn: new Date(Date.now() + 60_000).toISOString() } }),
  );
  await page.route("**/auth/me", (route) => route.fulfill({ json: usuario }));
  await page.route("**/misiones", (route) => route.fulfill({ status: 201, json: mision }));
  await page.route("**/catalogo", (route) => route.fulfill({ json: { misiones: [], heroes: [], lugares: [] } }));

  await page.goto("/ingresar?volver=/coordinacion");
  await page.getByLabel(textos.alias).fill(usuario.usuario);
  await page.getByLabel(textos.clave).fill("clave-de-prueba");
  await page.getByRole("button", { name: textos.ingresar }).click();
  await page.getByLabel("Nombre de la misión").fill(mision.nombre);
  await page.getByLabel("Lugar", { exact: true }).selectOption(String(mision.lugarId));
  await page.getByRole("checkbox", { name: "Vanguardia" }).check();
  await page.getByRole("button", { name: "Publicar misión" }).click();
  await page.getByRole("link", { name: "Ver la misión publicada en Campaña" }).click();
  const tarjeta = page.locator(`#mision-${mision.id}`);
  await expect(tarjeta.getByRole("heading", { name: mision.nombre })).toBeVisible();
  await expect(tarjeta).toContainText("Pendiente de aparecer en el catálogo público");
  await page.reload();
  await expect(tarjeta).toBeVisible();
});

test("flujo completo: crear, recuperar, editar y eliminar un equipo", async ({ page }) => {
  test.skip(!alias || !clave, "Define NEXO_ALIAS y NEXO_CLAVE con una cuenta de prueba propia.");
  const nombre = `Prueba ${Date.now().toString(36)}`;
  const nuevoNombre = `${nombre} editado`;

  await test.step("1. Ingresar con la cuenta de prueba", async () => {
    await ingresar(page);
  });

  await test.step("2. Reclutar dos héroes en la formación de la misión 1", async () => {
    await page.goto("/formacion/1");
    const botones = page.getByRole("button", { name: textos.reclutar });
    await expect(
      botones.first(),
      "No hay botones «Reclutar»: revisa que el catálogo cargue en /formacion/1.",
    ).toBeVisible();
    await botones.nth(0).click();
    await botones.first().click();
  });

  await test.step("3. Guardar el equipo en la API", async () => {
    await page.getByLabel(textos.nombreEquipo).fill(nombre);
    await page.getByRole("button", { name: textos.guardarEquipo }).click();
    await expect(
      page.getByRole("status").filter({ hasText: textos.equipoGuardado }),
      'Después de guardar debe aparecer un mensaje con role="status". Si ves un error, léelo: viene de la API.',
    ).toBeVisible();
  });

  await test.step("4. Recargar, volver a ingresar y encontrar el equipo en /equipos", async () => {
    await page.reload();
    await ingresar(page);
    await page.goto("/equipos");
    await expect(
      page.getByText(nombre, { exact: true }),
      "El equipo no aparece tras recargar: /equipos debe consultar la API, no un estado local.",
    ).toBeVisible();
  });

  const fila = () => page.getByRole("listitem").filter({ hasText: nombre });

  await test.step("5. Editar el nombre del equipo", async () => {
    await fila().getByRole("button", { name: textos.editar }).click();
    await page.getByLabel(textos.nombreEquipo).fill(nuevoNombre);
    await page.getByRole("button", { name: textos.guardarCambios }).click();
    await expect(page.getByText(nuevoNombre, { exact: true })).toBeVisible();
  });

  await test.step("6. Eliminar el equipo", async () => {
    const editado = page.getByRole("listitem").filter({ hasText: nuevoNombre });
    await editado.getByRole("button", { name: textos.eliminar }).click();
    const confirmar = page.getByRole("dialog").getByRole("button", { name: textos.confirmarEliminar });
    if (await confirmar.isVisible().catch(() => false)) await confirmar.click();
    await expect(
      page.getByText(nuevoNombre, { exact: true }),
      "El equipo sigue en la lista: después de DELETE (204) vuelve a consultar GET /equipos.",
    ).toHaveCount(0);
  });

  await test.step("7. Cerrar sesión", async () => {
    await page.getByRole("button", { name: textos.salir }).click();
    await expect(page.getByRole("link", { name: textos.ingresar })).toBeVisible();
  });
});

// ── Pruebas propias (tema Testing frontend) ──────────────────────────────────────────

test("autorización: un operador que intenta publicar una misión ve «Acceso denegado» (403)", async ({ page }) => {
  test.skip(!alias || !clave, "Define NEXO_ALIAS y NEXO_CLAVE con una cuenta de prueba propia.");
  await ingresar(page);
  await page.goto("/coordinacion");
  await page.getByLabel("Nombre de la misión").fill("Prueba de permiso");
  await page.getByLabel("Lugar").selectOption({ index: 1 });
  await page.getByLabel("Vanguardia").check();
  await page.getByRole("button", { name: "Publicar misión" }).click();
  await expect(page.getByRole("alert")).toContainText("Acceso denegado");
});

test("Campaña abre el briefing y permite formar el equipo de la misión elegida", async ({ page }) => {
  await page.goto("/");
  const tarjeta = page.getByRole("link", { name: /Ver briefing y requisitos/ }).nth(1);
  const destino = await tarjeta.getAttribute("href");
  await tarjeta.click();
  const briefing = page.getByRole("dialog");
  await expect(briefing.getByText("Condiciones para completar la misión")).toBeVisible();
  await briefing.getByRole("link", { name: /Formar equipo para esta misión/ }).click();
  await expect(page).toHaveURL((url) => url.pathname === destino);

  const cuartel = page.getByRole("region", { name: "Cuartel de operaciones" });
  await cuartel
    .getByRole("link", { name: /Reclutar unidad/ })
    .first()
    .click();
  await page.getByRole("button", { name: "Reclutar", exact: true }).first().click();
  await expect(page.getByRole("status").filter({ hasText: "se unió al escuadrón" })).toContainText(
    "1 de 4 plazas ocupadas",
  );
  await expect(cuartel.getByRole("img", { name: /Cuerpo completo/ })).toBeVisible();
  await expect(cuartel.getByRole("link", { name: /Ver expediente.*desde el cuartel/ })).toBeVisible();
  await expect(page.getByText("En tu equipo", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: /En equipo · retirar a/ }).click();
  await expect(page.getByRole("status").filter({ hasText: "salió del escuadrón" })).toContainText(
    "0 de 4 plazas ocupadas",
  );
  await expect(cuartel.getByRole("link", { name: /Reclutar unidad/ })).toHaveCount(4);
});

test("sin sesión /equipos pide ingresar y las rutas directas cargan al recargar", async ({ browser }) => {
  const contexto = await browser.newContext();
  const page = await contexto.newPage();
  await page.goto("/equipos");
  await expect(page.getByRole("link", { name: "Ingresa aquí" })).toBeVisible();
  for (const ruta of ["/heroes/3", "/formacion/1", "/catalogo"]) {
    const r = await page.goto(ruta);
    expect(r?.status(), `${ruta} debe responder 200`).toBe(200);
    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  }
  const r404 = await page.goto("/heroes/999");
  // El App Router puede enviar 200 si ya inició el streaming cuando se llama a notFound().
  expect([200, 404]).toContain(r404?.status());
  await expect(page.getByRole("heading", { name: "Ese héroe no existe" })).toBeVisible();
  await contexto.close();
});
