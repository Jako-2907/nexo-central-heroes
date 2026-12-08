import { useCallback, useEffect, useRef, useState } from "react";
import { cargarJSON, conReintento } from "../../../packages/dominio/cargar";
import { catalogoSchema, validar } from "../../../packages/dominio/esquemas";
import { mensajeDe, type EstadoCarga } from "../../../packages/dominio/estado";
import type { Catalogo } from "../../../packages/dominio/tipos";

const CANCELADA_POR_USUARIO = "cancelada-por-usuario";

// Paso 9 · Hook propio: estado, efecto con limpieza (AbortController), reintento y cancelación.
export function useCatalogo(url: string) {
  const [estado, setEstado] = useState<EstadoCarga<Catalogo>>({ estado: "cargando" });
  const [intento, setIntento] = useState(0);
  const controlador = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    controlador.current = controller;
    setEstado({ estado: "cargando" });
    conReintento(() => cargarJSON<unknown>(`${url}/catalogo`, controller.signal), { signal: controller.signal })
      .then((datos) => setEstado({ estado: "listo", datos: validar(catalogoSchema, datos) }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          // Cancelación por desmontaje: no se toca el estado. Cancelación pedida: se informa.
          if (controller.signal.reason === CANCELADA_POR_USUARIO)
            setEstado({ estado: "error", mensaje: "Petición cancelada" });
          return;
        }
        setEstado({ estado: "error", mensaje: mensajeDe(error) });
      });
    // Al desmontar o cambiar de URL se cancela la petición anterior: no actualiza un componente desmontado.
    return () => controller.abort();
  }, [url, intento]);

  const reintentar = useCallback(() => setIntento((n) => n + 1), []);
  const cancelar = useCallback(() => controlador.current?.abort(CANCELADA_POR_USUARIO), []);
  return { estado, reintentar, cancelar };
}
