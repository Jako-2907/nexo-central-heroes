import type { Heroe } from "./tipos";

// Paso 4 · Funciones flecha y anónimas.
// Las flechas no crean su propio `this`: el callback de filter usa `consulta`
// por cierre léxico, sin necesidad de bind ni de una variable `self`.
export const filtrarHeroes = (heroes: Heroe[], texto: string): Heroe[] => {
  const consulta = texto.trim().toLocaleLowerCase();
  return heroes.filter((heroe) => heroe.nombre.toLocaleLowerCase().includes(consulta));
};

// Combina nombre y rol. Un rol vacío significa «todos».
export const filtrarPorNombreYRol = (heroes: Heroe[], nombre: string, rol: string): Heroe[] =>
  filtrarHeroes(heroes, nombre).filter((heroe) => rol === "" || heroe.rol === rol);
