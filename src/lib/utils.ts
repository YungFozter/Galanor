import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Formatea valores a la moneda oficial de Bolivia (Bolivianos, Bs.)
 * con separador de miles (.) y centavos (,).
 * Ejemplo: formatPrice(150.5) -> "Bs. 150,50"
 */
export function formatPrice(price: number): string {
  const formatted = new Intl.NumberFormat("es-BO", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price || 0);

  return `Bs. ${formatted}`;
}
