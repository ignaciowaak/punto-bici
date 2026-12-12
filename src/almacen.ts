/**
 * Algunos navegadores (modo privado, WebViews de apps, almacenamiento bloqueado o lleno)
 * lanzan una excepción al tocar localStorage o sessionStorage. Si pasa, se reemplaza
 * por uno en memoria para que la tienda siga funcionando en esa pestaña.
 */
function enMemoria(): Storage {
  const datos = new Map<string, string>()
  return {
    get length() {
      return datos.size
    },
    clear: () => datos.clear(),
    getItem: (k) => datos.get(k) ?? null,
    key: (i) => [...datos.keys()][i] ?? null,
    removeItem: (k) => void datos.delete(k),
    setItem: (k, v) => void datos.set(k, String(v)),
  }
}

for (const nombre of ['localStorage', 'sessionStorage'] as const) {
  try {
    const s = window[nombre]
    s.setItem('pb_sonda', '1')
    s.removeItem('pb_sonda')
  } catch {
    try {
      Object.defineProperty(window, nombre, { value: enMemoria(), configurable: true })
    } catch {
      /* sin remedio: los accesos protegidos de estado.ts siguen cubriendo el catálogo */
    }
  }
}
