export type FotoRef = {
  publicId?: string
  url?: string
  alt?: string
  orden?: number
}

/** Video de un producto. Retrocompatible: los productos viejos no tienen «videos». */
export type VideoProducto = {
  url: string
  publicId?: string
  poster?: string
  titulo?: string
  orden?: number
}

export type Variante = { nombre: string; stock: number; precio?: number }

export type Producto = {
  id: string
  slug: string
  codigo?: string
  nombre: string
  marca?: string
  catId: string
  catPath: string[]
  /** Góndola del showroom 3D elegida manualmente. Si falta, se resuelve por categoría. */
  gondola?: string
  precio: number
  stock: number
  variantes?: Record<string, Variante>
  attrs?: Record<string, string | string[]>
  destacado?: boolean
  visible?: boolean
  combo?: boolean
  dato?: string
  descripcionCorta?: string
  descripcion?: string
  compat?: string
  specs?: { nombre: string; valor: string }[]
  fotos?: FotoRef[]
  videos?: VideoProducto[]
  palabras?: string[]
  seoTitulo?: string
  seoDescripcion?: string
  actualizado?: number
  orden?: number
}

/**
 * RTDB: gondolas/{id}. Las 14 originales conservan su id (fija: true).
 * categorias: categorías cuyos productos y subcategorías van a esta góndola.
 * rol respaldo: recibe productos sin otra góndola.
 * rol ofertas: se completa además con las promociones vigentes.
 * rol bicicletas: exhibición de bicicletas completas.
 * Si el nodo está vacío se usan las 14 góndolas por defecto del código.
 */
export type GondolaConfig = {
  id: string
  nombre: string
  orden: number
  categorias: Record<string, boolean>
  archivada?: boolean
  fija?: boolean
  rol?: 'respaldo' | 'ofertas' | 'bicicletas'
}

export type Categoria = {
  id: string
  nombre: string
  nombreCorto?: string
  slug: string
  parentId?: string | null
  ruta: string
  orden: number
  visible: boolean
  ocultarProductos?: boolean
  archivado?: boolean
  tipo: 'arbol' | 'enlace'
  href?: string
  icono?: string
  filtros?: string[]
  profundidad: number
  actualizado?: number
}

export type Promo = {
  id: string
  nombre: string
  nombreVisible?: string
  tipo: 'porcentaje' | 'precio_fijo' | 'combo'
  valor: number
  desde?: number | null
  hasta?: number | null
  alcance: { productos?: string[]; categorias?: string[] }
  activa: boolean
  prioridad?: number
  archivada?: boolean
  actualizado?: number
}

export type IndiceItem = {
  id: string
  slug: string
  nombre: string
  nombreNorm: string
  tokens: string[]
  marca?: string
  codigo?: string
  catPath: string[]
  catNombre: string
  keys: string
  visible: boolean
  precio: number
  stock: number
}

export type Banner = {
  id: string
  titulo?: string
  texto: string
  href?: string
  ubicacion: 'barra' | 'popup' | 'home' | 'listado'
  imagen?: FotoRef
  imagenMovil?: FotoRef
  activa: boolean
  desde?: number | null
  hasta?: number | null
  orden?: number
}

export type ZonaEnvio = { nombre: string; costo: number; barrios: string[] }

export type Config = {
  version: number
  negocio: {
    nombre: string
    direccion: string
    direccionConfirmada?: boolean
    ciudad: string
    provincia?: string
    telefono?: string
    whatsapp?: string
    email?: string
    cuit?: string
    razonSocial?: string
    condicionIva?: string
    lat?: number | null
    lng?: number | null
    mapaUrl?: string
    /** URL para el iframe del mapa (Google Maps con output=embed). */
    mapaEmbed?: string
    /** Esquina de referencia, ej. «Colón y Neuquén». */
    esquina?: string
    /** PENDIENTE: razón social y CUIT para las políticas. */
    legalesPendiente?: boolean
    redes?: { ig?: string; fb?: string; tiktok?: string }
  }
  horarios: {
    lun_vie: { abre: string; cierra: string }
    sab: { abre: string; cierra: string }
    dom: { abre: string; cierra: string }
    /** Horario propio de cada día (dom, lun, mar, mie, jue, vie, sab). Tiene prioridad sobre lun_vie/sab/dom. */
    dias?: Partial<Record<'dom' | 'lun' | 'mar' | 'mie' | 'jue' | 'vie' | 'sab', { abre: string; cierra: string } | null>>
  }
  cierres?: Record<string, { motivo: string }>
  envio: {
    ejemplo?: boolean
    nota?: string
    zonas: Record<string, ZonaEnvio>
    gratisDesde?: number | null
    preparacion?: string
  }
  pagos: {
    cuotas?: { activo?: boolean; cantidad?: number; sinInteres?: boolean }
    /** Medios de pago que se muestran en la tienda. PENDIENTE de confirmación final del local. */
    medios?: string[]
    mediosPendiente?: boolean
  }
  stock?: { umbralBajo?: number }
  resenas?: { puntaje?: number | null; cantidad?: number | null; url?: string; testimonios?: { nombre: string; texto: string; detalle?: string; estrellas?: number }[] }
  aviso?: { activo?: boolean; texto?: string }
  sinonimos?: Record<string, string[]>
  colores?: Record<string, string>
  logo?: { publicId?: string; url?: string; alt?: string; linea1?: string; acento?: string; bajada?: string }
  favicon?: { publicId?: string; url?: string }
  /** Subida directa desde el panel: cloud name y upload preset SIN firmar (no son secretos). */
  cloudinary?: { cloudName?: string; uploadPreset?: string }
  hero?: HeroSlide[]
  atajos?: Atajo[]
  servicios?: {
    intro?: string
    paquetes?: { id: string; nombre: string; resumen: string; incluye: string[]; precioDesde?: number | null; nota?: string }[]
    otros?: string[]
  }
  comoComprar?: { titulo: string; texto: string }[]
  confianza?: { icono: string; titulo: string; texto: string }[]
  nosotros?: { titulo?: string; parrafos?: string[]; foto?: FotoRef }
  faq?: { q: string; a: string }[]
  legales?: Record<string, { titulo: string; actualizado?: string; bloques: { tipo?: string; texto: string }[] }>
  seo?: Record<string, { titulo?: string; descripcion?: string }>
  navExtra?: { texto: string; href: string }[]
  navInferior?: { texto: string; href: string; icono: string }[]
  textos: Record<string, string>
  filtrosNombres?: Record<string, string>
  og?: FotoRef
  diseno?: Diseno
  /** Animaciones de la portada y del carrito. Se edita en «Animaciones» del panel. Puede faltar: hay valores sugeridos. */
  animaciones?: Partial<AnimacionesConfig>
}

export type HeroSlide = {
  id: string
  titulo: string
  subtitulo?: string
  boton?: string
  botonHref?: string
  enlace?: string
  enlaceHref?: string
  imagen?: FotoRef
  imagenMovil?: FotoRef
  alt?: string
  activo?: boolean
}

export type Atajo = { id: string; titulo: string; texto?: string; href: string; icono?: string; accion?: string }

/** Diseño visible de la tienda. Se edita en «Diseño y marca» del panel. */
export type Diseno = {
  paleta?: string
  colorPrincipal?: string
  colorFondo?: string
  colorTexto?: string
  colorOscuro?: string
  fuente?: string
  fuenteTitulos?: string
  tamano?: 'compacto' | 'normal' | 'grande'
  logoModo?: 'texto' | 'imagen'
  logo?: FotoRef | null
  marca?: { linea1?: string; acento?: string; bajada?: string }
  actualizado?: number
}


/* ───────── Animaciones de la portada (config/animaciones) ───────── */

export type ChipHero = { etiqueta: string; href: string }

/** Portada con video a pantalla completa, estilo Cowboy. */
export type HeroVideoConfig = {
  activo: boolean
  videoUrl?: string
  posterUrl?: string
  titular?: string
  subtitulo?: string
  botonTexto?: string
  botonHref?: string
  puntosClave?: string[]
  chips?: ChipHero[]
}

export type ItemGaleriaHorizontal = { id: string; imagenUrl: string; titulo: string; subtitulo?: string; href?: string }

/** Franja cinematográfica que se desliza de costado al scrollear (GSAP + ScrollTrigger). */
export type GaleriaHorizontalConfig = {
  activo: boolean
  titulo?: string
  subtitulo?: string
  items?: ItemGaleriaHorizontal[]
}

export type TarjetaApilada = {
  id: string
  insignia?: string
  titulo: string
  descripcion: string
  imagenUrl?: string
  botonTexto?: string
  href?: string
  acento?: string
}

/** Tarjetas que se apilan al scrollear (CSS scroll-driven animations). */
export type TarjetasApiladasConfig = {
  activo: boolean
  titulo?: string
  subtitulo?: string
  items?: TarjetaApilada[]
}

/** La miniatura del producto vuela con resorte hasta el carrito (Motion). */
export type CarritoElasticoConfig = { activo: boolean }

export type AnimacionesConfig = {
  heroVideo: HeroVideoConfig
  galeriaHorizontal: GaleriaHorizontalConfig
  tarjetasApiladas: TarjetasApiladasConfig
  carritoElastico: CarritoElasticoConfig
  actualizado?: number
}
