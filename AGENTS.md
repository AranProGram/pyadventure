# Flujo de trabajo de PyVenture

1. Guarda los cambios de este repositorio en `fix/beta`. Incorpora primero cualquier cambio nuevo de `main` sin perder trabajo de ninguna rama.
2. Comprueba en `fix/beta` las funciones afectadas. Si una prueba falla, corrige el problema y repite la prueba.
3. Integra en `main` la versión comprobada. Si `main` ha avanzado, incorpora los cambios en `fix/beta` y vuelve a comprobar la integración.
4. Verifica que ambas ramas remotas contienen los cambios y conserva `fix/beta` para el siguiente trabajo.
