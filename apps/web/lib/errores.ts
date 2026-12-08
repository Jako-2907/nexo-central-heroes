import { esErrorApi } from "./http";

// Traduce un error de la API, de red o de formato a un texto para la interfaz.
// Conserva el mensaje del servidor cuando aporta detalle (400 y 409).
export function mensajeDeError(error: unknown, contexto?: "eliminar-equipo"): string {
  if (esErrorApi(error)) {
    switch (error.status) {
      case 400:
        return `Datos inválidos: ${error.message}`;
      case 401:
        return "Tu sesión expiró o no es válida. Inicia sesión de nuevo.";
      case 403:
        return "Acceso denegado: tu rol no permite esta operación.";
      case 404:
        return "No encontrado: el recurso no existe o pertenece a otra cuenta.";
      case 409:
        return contexto === "eliminar-equipo"
          ? "Primero quita sus asignaciones: el equipo sigue asignado a una misión."
          : `Conflicto: ${error.message}`;
      case 413:
        return "La petición es demasiado grande.";
      case 415:
        return "La petición no se envió como JSON.";
      case 429:
        return `Demasiadas peticiones. Espera ${error.reintentarEn ?? "unos"} segundos e inténtalo de nuevo.`;
      default:
        return `La API respondió ${error.status}: ${error.message}`;
    }
  }
  if (error instanceof Error) return error.message;
  return "Ocurrió un error inesperado.";
}
