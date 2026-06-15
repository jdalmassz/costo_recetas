export type Unit = 'g' | 'kg' | 'ml' | 'l' | 'unidad' | 'cucharada' | 'cucharadita' | 'taza';

export interface Ingredient {
  id: string;
  name: string;
  category: string;
  defaultUnit: Unit;
  createdAt: number;
}

export interface Price {
  id: string;
  ingredientId: string;
  cost: number;
  amount: number;
  unit: Unit;
  supplier: string;
  notes: string;
  createdAt: number;
}

export interface Recipe {
  id: string;
  name: string;
  instructions: string;
  servings: number;
  createdAt: number;
}

export interface RecipeIngredient {
  id: string;
  recipeId: string;
  ingredientId: string;
  quantity: number;
  unit: Unit;
  selectedPriceId: string | null;
}

export const CATEGORIES = [
  'Verdura',
  'Fruta',
  'Proteína',
  'Lácteo',
  'Granos',
  'Especias',
  'Aceites',
  'Harinas',
  'Conservas',
  'Congelados',
  'Bebidas',
  'Otros',
] as const;

export const UNITS: Unit[] = ['g', 'kg', 'ml', 'l', 'unidad', 'cucharada', 'cucharadita', 'taza'];

export const UNIT_LABELS: Record<Unit, string> = {
  g: 'gramos',
  kg: 'kilogramos',
  ml: 'mililitros',
  l: 'litros',
  unidad: 'unidades',
  cucharada: 'cucharadas',
  cucharadita: 'cucharaditas',
  taza: 'tazas',
};

export function convertToGrams(amount: number, unit: Unit): number {
  switch (unit) {
    case 'g': return amount;
    case 'kg': return amount * 1000;
    default: return amount;
  }
}

export function convertToMl(amount: number, unit: Unit): number {
  switch (unit) {
    case 'ml': return amount;
    case 'l': return amount * 1000;
    case 'cucharada': return amount * 15;
    case 'cucharadita': return amount * 5;
    case 'taza': return amount * 240;
    default: return amount;
  }
}

export function getCostPerUnit(price: Price): number {
  const baseGrams = convertToGrams(price.amount, price.unit);
  const baseMl = convertToMl(price.amount, price.unit);
  if (price.unit === 'unidad') return price.cost / price.amount;
  if (baseGrams > 0 && (price.unit === 'g' || price.unit === 'kg')) return price.cost / baseGrams;
  if (baseMl > 0) return price.cost / baseMl;
  return price.cost / price.amount;
}

export function calcIngredientCost(
  quantity: number,
  recipeUnit: Unit,
  price: Price,
): number {
  const costPerUnit = getCostPerUnit(price);
  const qtyInBase = price.unit === 'unidad'
    ? quantity
    : ['g', 'kg'].includes(recipeUnit) || ['g', 'kg'].includes(price.unit)
      ? convertToGrams(quantity, recipeUnit)
      : convertToMl(quantity, recipeUnit);
  return qtyInBase * costPerUnit;
}

let _idCounter = Date.now();
export function genId(): string {
  return (++_idCounter).toString(36);
}
