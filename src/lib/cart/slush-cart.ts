import { createCartStore } from "./createCartStore";

export interface SlushCartItem {
  /** Sabor del granizado, o nombre del producto si es un extra (licor, snack...). */
  flavorName: string;
  /** Granizado en vaso desechable. */
  sizeOz?: number;
  /** Texto del tamaño cuando no es en onzas (vasos coleccionables, recargas). */
  sizeLabel?: string;
}

/** "Lulo · 16 oz", "Miami · TriniSlush 1L (recarga)" o solo "Coronita". */
export function slushSizeText(item: SlushCartItem): string | null {
  if (item.sizeLabel) return item.sizeLabel;
  if (item.sizeOz) return `${item.sizeOz} oz`;
  return null;
}

export function slushLineLabel(item: SlushCartItem): string {
  const size = slushSizeText(item);
  return size ? `${item.flavorName} (${size})` : item.flavorName;
}

export const useSlushCart = createCartStore<SlushCartItem>("trinity-slush-cart");
