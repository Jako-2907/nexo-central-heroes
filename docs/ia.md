# Desarrollo asistido por IA

El código de `packages/dominio/normalizarIds.ts` registra la propuesta `valor.map(Number).filter(Boolean)`. La conversión acepta cadenas y booleanos, deja pasar negativos y decimales, mantiene duplicados y falla si la entrada carece de `map`.

La implementación valida primero que la entrada sea un array. Después acepta enteros positivos sin convertir tipos y utiliza un `Set` para preservar el orden de la primera aparición. `tests/dominio.test.ts` comprueba entradas malformadas y duplicados.

En Formación, «Importar selección de héroes» acepta un array JSON con uno a cuatro IDs distintos que existan en el catálogo. Si la normalización elimina elementos, se informa del error y se conserva la selección actual.

La revisión asistida actual cotejó el taller con el código, reconstruyó la matriz de evidencias, añadió el workflow y ejecutó las verificaciones locales. Los resultados se pueden reproducir con el README y los comandos de la matriz.
