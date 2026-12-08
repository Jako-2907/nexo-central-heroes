// Paso 34 · Contraste WCAG 2.2 sin librerías.

const HEX = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i;

function canales(hex: string): [number, number, number] {
  const m = HEX.exec(hex);
  if (!m) throw new Error(`Color inválido: «${hex}». Usa #rrggbb.`);
  return [m[1], m[2], m[3]].map((c) => parseInt(c!, 16) / 255) as [number, number, number];
}

// Linealiza cada canal sRGB y pondera según la sensibilidad del ojo.
export function luminancia(hex: string): number {
  const [r, g, b] = canales(hex).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)) as [
    number,
    number,
    number,
  ];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contraste(a: string, b: string): number {
  const [mayor, menor] = [luminancia(a), luminancia(b)].sort((x, y) => y - x) as [number, number];
  return Math.round(((mayor + 0.05) / (menor + 0.05)) * 100) / 100;
}

export function cumpleAA(texto: string, fondo: string, grande = false): boolean {
  return contraste(texto, fondo) >= (grande ? 3 : 4.5);
}
