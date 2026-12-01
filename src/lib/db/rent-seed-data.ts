import type { Property } from "./properties";

/**
 * Provisional catalog for Trini Beach Rental — content is placeholder
 * (reuses the two existing /media/rent images) until the client provides
 * real photos, prices and copy. Editable afterwards from /admin/rent
 * (each field maps 1:1 to the property editor form) or by changing this
 * file and re-running the seed endpoint.
 */

const PLACEHOLDER_IMAGES = [
  { url: "/media/rent/house/letrero-tobogan.webp", alt: "Trini House" },
  { url: "/media/rent/house/piscina-aerea.webp", alt: "Piscina de Trini House" },
];

const now = () => new Date().toISOString();

const triniHouse: Property = {
  id: "trini-house",
  type: "house",
  slug: "trini-house",
  name: "Trini House",
  description:
    "Casa completa frente al mar para grupos grandes: 6 habitaciones, piscina privada y zonas sociales pensadas para desconectar sin perder el estándar Trinity. Contenido y precios provisionales — se reemplazan cuando el cliente entregue el material definitivo.",
  order: 0,
  status: "activa",
  capacity: { maxGuests: 12, maxAdults: 10, maxChildren: 6 },
  rooms: { bedrooms: 6, beds: 8, bathrooms: 5 },
  amenities: [
    "Piscina privada",
    "WiFi de alta velocidad",
    "Parqueadero privado",
    "Aire acondicionado",
    "Cocina totalmente equipada",
    "Vista al mar",
    "Zona BBQ",
    "Seguridad 24h",
  ],
  pricing: { basePrice: 1800000, seasons: [] },
  media: { images: PLACEHOLDER_IMAGES, videos: [] },
  location: {
    address: "Santa Marta, Colombia (dirección provisional — pendiente de confirmar con el cliente)",
    mapsUrl: undefined,
  },
  blockedRanges: [],
  createdAt: now(),
  updatedAt: now(),
};

// Trini House es el unico alojamiento (los 16 apartamentos se eliminaron en dic 2026).
export const SEED_PROPERTIES: Property[] = [triniHouse];
