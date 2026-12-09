import { solicitar } from "./http";
import { sesionSchema, usuarioSchema, validar } from "../../../packages/dominio/esquemas";
import type { Credenciales, Sesion, Usuario } from "../../../packages/dominio/tipos";

export type { Credenciales, Sesion, Usuario };

// Paso 19 · Autenticación. El rol lo asigna el servidor: nunca se envía desde el frontend.
// Errores HTTP → ErrorApi con status y mensaje; red → Error sin status;
// respuesta con otra forma → Error("Respuesta inválida").

export async function registrarUsuario(datos: Credenciales): Promise<Sesion> {
  return validar(sesionSchema, await solicitar("/auth/registro", { metodo: "POST", cuerpo: datos }));
}

export async function iniciarSesion(datos: Credenciales): Promise<Sesion> {
  return validar(sesionSchema, await solicitar("/auth/login", { metodo: "POST", cuerpo: datos }));
}

export async function obtenerUsuarioActual(token: string): Promise<Usuario> {
  return validar(usuarioSchema, await solicitar("/auth/me", { token, cache: "no-store" }));
}

// 204 sin cuerpo: no se lee JSON y no se devuelve nada.
export async function cerrarSesion(token: string): Promise<void> {
  await solicitar("/auth/logout", { metodo: "POST", token });
}
