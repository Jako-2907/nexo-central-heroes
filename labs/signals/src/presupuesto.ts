import { signal, computed } from "@preact/signals-core";

// Paso 23 · Reactividad con signals. `disponible` es derivado: se recalcula solo cuando
// cambia `costes`, sin sincronizar un segundo estado con useEffect.
export function crearPresupuesto(limite: number) {
  const costes = signal<number[]>([]);
  const disponible = computed(() => limite - costes.value.reduce((total, c) => total + c, 0));
  // Potencia derivada a partir de las medias de cada héroe reclutado.
  const medias = signal<number[]>([]);
  const potencia = computed(() => Math.round(medias.value.reduce((t, m) => t + m, 0)));

  return {
    costes,
    disponible,
    medias,
    potencia,
    añadir(coste: number, media = 0) {
      costes.value = [...costes.value, coste];
      medias.value = [...medias.value, media];
    },
    retirar(indice: number) {
      costes.value = costes.value.filter((_, i) => i !== indice);
      medias.value = medias.value.filter((_, i) => i !== indice);
    },
  };
}
