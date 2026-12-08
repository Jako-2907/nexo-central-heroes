import Link from "next/link";

// Paso 15 · Meta-frameworks: ruta dinámica /heroes/[id].
export function rutaHeroe(id: number): string {
  if (!Number.isInteger(id) || id <= 0) throw new Error(`ID de héroe inválido: ${id}`);
  return `/heroes/${id}`;
}

// Link de Next.js renderiza un <a href> real: funciona con teclado, clic central y sin JS.
export function EnlaceHeroe({ heroe }: { heroe: { id: number; nombre: string } }) {
  return <Link href={rutaHeroe(heroe.id)}>{heroe.nombre}</Link>;
}
