// Paso 11 · Formatos de intercambio: URLSearchParams codifica espacios, ñ y & sin concatenar texto.
export function serializarFiltros(nombre: string, rol: string): string {
  return new URLSearchParams({ nombre, rol }).toString();
}

// Lectura tolerante: un parámetro ausente equivale a filtro vacío.
// Límite: el rol se acepta solo si es uno de los roles conocidos.
export function leerFiltros(
  consulta: string | URLSearchParams,
  rolesValidos: readonly string[],
): { nombre: string; rol: string } {
  const p = typeof consulta === "string" ? new URLSearchParams(consulta) : consulta;
  const nombre = (p.get("nombre") ?? "").slice(0, 60);
  const rol = p.get("rol") ?? "";
  return { nombre, rol: rolesValidos.includes(rol) ? rol : "" };
}
