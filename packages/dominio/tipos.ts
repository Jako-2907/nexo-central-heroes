// Tipos del contrato de la API docente (/api/nexo/v2/openapi).
// Los comparten el laboratorio Vite y la app Next.js.

export type Rol = "Vanguardia" | "Control" | "Soporte";
export const ROLES: readonly Rol[] = ["Vanguardia", "Control", "Soporte"];

export type ArteHeroe = {
  retrato: string;
  cuerpoCompleto?: string;
  columna: number;
  fila: number;
  columnas: number;
  filas: number;
};

export type Heroe = {
  id: number;
  nombre: string;
  rol: string;
  coste: number;
  fuerza: number;
  inteligencia: number;
  velocidad: number;
  slug?: string;
  faccionId?: number;
  poder?: string;
  descripcion?: string;
  arte?: ArteHeroe;
};

export type Mision = {
  id: number;
  nombre: string;
  presupuesto: number;
  objetivo: number;
  rolesRequeridos: string[];
  lugarId?: number;
  riesgo?: string;
  descripcion?: string;
};

export type Lugar = { id: number; nombre: string };
export type Faccion = { id: number; nombre: string };

export type Pagina<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

export type Catalogo = {
  heroes: Heroe[];
  misiones: Mision[];
  facciones: Faccion[];
  lugares: Lugar[];
};

export type EntradaEquipo = { nombre: string; integrantes: number[] };

export type Equipo = {
  id: number;
  usuarioId: number;
  nombre: string;
  integrantes: number[];
  coste: number;
  potencia: number;
  roles: string[];
};

export type EntradaAsignacion = { equipoId: number; misionId: number };

export type Asignacion = {
  id: number;
  usuarioId: number;
  equipoId: number;
  misionId: number;
};

export type EntradaMision = {
  nombre: string;
  lugarId: number;
  presupuesto: number;
  objetivo: number;
  rolesRequeridos: Rol[];
};

export type Credenciales = { usuario: string; clave: string };
export type Usuario = { id: number; usuario: string; rol: "operador" | "coordinador" };
export type Sesion = { token: string; expiraEn: string; usuario: Usuario };
