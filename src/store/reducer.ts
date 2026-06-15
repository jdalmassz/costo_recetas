import type { Ingredient, Price, Recipe, RecipeIngredient } from '@/types';

export interface StoreState {
  ingredients: Ingredient[];
  prices: Price[];
  recipes: Recipe[];
  recipeIngredients: RecipeIngredient[];
}

export type StoreAction =
  | { type: 'SET_STATE'; payload: StoreState }
  | { type: 'ADD_INGREDIENT'; payload: Ingredient }
  | { type: 'UPDATE_INGREDIENT'; payload: Ingredient }
  | { type: 'DELETE_INGREDIENT'; payload: string }
  | { type: 'ADD_PRICE'; payload: Price }
  | { type: 'UPDATE_PRICE'; payload: Price }
  | { type: 'DELETE_PRICE'; payload: string }
  | { type: 'ADD_RECIPE'; payload: Recipe }
  | { type: 'UPDATE_RECIPE'; payload: Recipe }
  | { type: 'DELETE_RECIPE'; payload: string }
  | { type: 'ADD_RECIPE_INGREDIENT'; payload: RecipeIngredient }
  | { type: 'UPDATE_RECIPE_INGREDIENT'; payload: RecipeIngredient }
  | { type: 'DELETE_RECIPE_INGREDIENT'; payload: string }
  | { type: 'SET_RECIPE_INGREDIENTS'; payload: RecipeIngredient[] };

export const initialState: StoreState = {
  ingredients: [],
  prices: [],
  recipes: [],
  recipeIngredients: [],
};

export function storeReducer(state: StoreState, action: StoreAction): StoreState {
  switch (action.type) {
    case 'SET_STATE':
      return action.payload;
    case 'ADD_INGREDIENT':
      return { ...state, ingredients: [...state.ingredients, action.payload] };
    case 'UPDATE_INGREDIENT':
      return {
        ...state,
        ingredients: state.ingredients.map((i) =>
          i.id === action.payload.id ? action.payload : i,
        ),
      };
    case 'DELETE_INGREDIENT':
      return {
        ...state,
        ingredients: state.ingredients.filter((i) => i.id !== action.payload),
        prices: state.prices.filter((p) => p.ingredientId !== action.payload),
        recipeIngredients: state.recipeIngredients.filter(
          (ri) => ri.ingredientId !== action.payload,
        ),
      };
    case 'ADD_PRICE':
      return { ...state, prices: [...state.prices, action.payload] };
    case 'UPDATE_PRICE':
      return {
        ...state,
        prices: state.prices.map((p) => (p.id === action.payload.id ? action.payload : p)),
      };
    case 'DELETE_PRICE':
      return { ...state, prices: state.prices.filter((p) => p.id !== action.payload) };
    case 'ADD_RECIPE':
      return { ...state, recipes: [...state.recipes, action.payload] };
    case 'UPDATE_RECIPE':
      return {
        ...state,
        recipes: state.recipes.map((r) => (r.id === action.payload.id ? action.payload : r)),
      };
    case 'DELETE_RECIPE':
      return {
        ...state,
        recipes: state.recipes.filter((r) => r.id !== action.payload),
        recipeIngredients: state.recipeIngredients.filter(
          (ri) => ri.recipeId !== action.payload,
        ),
      };
    case 'ADD_RECIPE_INGREDIENT':
      return {
        ...state,
        recipeIngredients: [...state.recipeIngredients, action.payload],
      };
    case 'UPDATE_RECIPE_INGREDIENT':
      return {
        ...state,
        recipeIngredients: state.recipeIngredients.map((ri) =>
          ri.id === action.payload.id ? action.payload : ri,
        ),
      };
    case 'DELETE_RECIPE_INGREDIENT':
      return {
        ...state,
        recipeIngredients: state.recipeIngredients.filter((ri) => ri.id !== action.payload),
      };
    case 'SET_RECIPE_INGREDIENTS':
      return { ...state, recipeIngredients: action.payload };
    default:
      return state;
  }
}
