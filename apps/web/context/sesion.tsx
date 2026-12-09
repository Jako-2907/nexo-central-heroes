"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { cerrarSesion, obtenerUsuarioActual, type Sesion } from "../lib/autenticacion";
import { esErrorApi } from "../lib/http";
import { sesionSchema } from "../../../packages/dominio/esquemas";

export type { Sesion };

type ValorSesion = {
  sesion: Sesion | null;
  restaurando: boolean;
  guardarSesion: (sesion: Sesion) => void;
  limpiarSesion: () => void;
  // Revoca el token en la API. Si falla la red, rechaza y conserva la sesión para reintentar.
  salir: () => Promise<void>;
  // Para cualquier error de una operación privada: un 401 limpia la sesión local.
  revisarError: (error: unknown) => void;
};

const SesionContext = createContext<ValorSesion | null>(null);

// El token vive en el estado de React (memoria). Además se refleja en sessionStorage
// de esta pestaña para que una ruta abierta directamente no expulse a la persona;
// nunca en localStorage ni cookies. Se borra al salir, ante un 401 o al expirar,
// y al restaurarlo se vuelve a validar con GET /auth/me. Ver docs/decisiones.md (ADR-04).
const CLAVE = "nexo.sesion";

function leerGuardada(): Sesion | null {
  try {
    const crudo = sessionStorage.getItem(CLAVE);
    if (!crudo) return null;
    const r = sesionSchema.safeParse(JSON.parse(crudo));
    if (!r.success || Date.parse(r.data.expiraEn) <= Date.now()) {
      sessionStorage.removeItem(CLAVE);
      return null;
    }
    return r.data;
  } catch {
    return null;
  }
}

function escribir(sesion: Sesion | null) {
  try {
    if (sesion) sessionStorage.setItem(CLAVE, JSON.stringify(sesion));
    else sessionStorage.removeItem(CLAVE);
  } catch {
    // Almacenamiento no disponible (modo privado estricto): la sesión sigue en memoria.
  }
}

export function SesionProveedor({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(null);
  const [restaurando, setRestaurando] = useState(true);
  // Cada cambio de sesión incrementa la versión: una respuesta que llegue tarde
  // (por ejemplo, /auth/me después de salir) se descarta.
  const version = useRef(0);

  const guardarSesion = useCallback((nueva: Sesion) => {
    version.current++;
    escribir(nueva);
    setSesion(nueva);
  }, []);

  const limpiarSesion = useCallback(() => {
    version.current++;
    escribir(null);
    setSesion(null);
  }, []);

  const actualizarUsuario = useCallback(
    async (guardada: Sesion) => {
      const mia = ++version.current;
      try {
        const usuario = await obtenerUsuarioActual(guardada.token);
        if (mia !== version.current) return;
        const actualizada = { ...guardada, usuario };
        escribir(actualizada);
        setSesion(actualizada);
      } catch (error) {
        if (mia === version.current && esErrorApi(error) && error.status === 401) limpiarSesion();
      }
    },
    [limpiarSesion],
  );

  // Restauración: lee la copia de la pestaña y la confirma con GET /auth/me.
  useEffect(() => {
    const mia = ++version.current;
    Promise.resolve(leerGuardada())
      .then(async (guardada) => {
        if (!guardada || mia !== version.current) return;
        setSesion(guardada);
        await actualizarUsuario(guardada);
      })
      .finally(() => setRestaurando(false));
  }, [actualizarUsuario]);

  // El rol puede cambiar en la API mientras la pestaña queda abierta.
  useEffect(() => {
    if (!sesion || restaurando) return;
    const alVolver = () => void actualizarUsuario(sesion);
    window.addEventListener("focus", alVolver);
    return () => window.removeEventListener("focus", alVolver);
  }, [sesion, restaurando, actualizarUsuario]);

  // Expiración local: al llegar expiraEn se limpia sin esperar a un 401.
  useEffect(() => {
    if (!sesion) return;
    const restante = Date.parse(sesion.expiraEn) - Date.now();
    const t = setTimeout(limpiarSesion, Math.max(0, Math.min(restante, 2 ** 31 - 1)));
    return () => clearTimeout(t);
  }, [sesion, limpiarSesion]);

  const salir = useCallback(async () => {
    if (!sesion) return;
    try {
      await cerrarSesion(sesion.token);
    } catch (error) {
      // 401: el token ya no sirve en el servidor; se limpia igual.
      if (!(esErrorApi(error) && error.status === 401)) throw error;
    }
    limpiarSesion();
  }, [sesion, limpiarSesion]);

  const revisarError = useCallback(
    (error: unknown) => {
      if (esErrorApi(error) && error.status === 401) limpiarSesion();
    },
    [limpiarSesion],
  );

  const valor = useMemo(
    () => ({ sesion, restaurando, guardarSesion, limpiarSesion, salir, revisarError }),
    [sesion, restaurando, guardarSesion, limpiarSesion, salir, revisarError],
  );

  return <SesionContext.Provider value={valor}>{children}</SesionContext.Provider>;
}

export function useSesion() {
  const valor = useContext(SesionContext);
  if (!valor) throw new Error("useSesion se usa dentro de <SesionProveedor>.");
  return valor;
}
