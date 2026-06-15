import { createContext, useContext, useReducer, useEffect, useRef, type ReactNode } from 'react';

import { storeReducer, initialState, type StoreState, type StoreAction } from './reducer';
import {
  loadIngredients,
  loadPrices,
  loadRecipes,
  loadRecipeIngredients,
  saveIngredient,
  deleteIngredient,
  savePrice,
  deletePrice,
  saveRecipe,
  deleteRecipe,
  saveRecipeIngredient,
  deleteRecipeIngredient,
  deletePricesByIngredient,
  deleteRecipeIngredientsByRecipe,
  deleteRecipeIngredientsByIngredient,
} from './database';

interface StoreContextValue {
  state: StoreState;
  dispatch: React.Dispatch<StoreAction>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const STORAGE_KEY = 'costo_recetas_store';

function loadStateFromLocalStorage(): StoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return initialState;
}

async function loadStateFromDb(): Promise<StoreState | null> {
  try {
    const [ingredients, prices, recipes, recipeIngredients] = await Promise.all([
      loadIngredients(),
      loadPrices(),
      loadRecipes(),
      loadRecipeIngredients(),
    ]);
    if (ingredients.length === 0 && prices.length === 0 && recipes.length === 0 && recipeIngredients.length === 0) {
      return null;
    }
    return { ingredients, prices, recipes, recipeIngredients };
  } catch {
    return null;
  }
}

async function persistAction(action: StoreAction) {
  try {
    switch (action.type) {
      case 'ADD_INGREDIENT':
        await saveIngredient(action.payload);
        break;
      case 'UPDATE_INGREDIENT':
        await saveIngredient(action.payload);
        break;
      case 'DELETE_INGREDIENT':
        await Promise.all([
          deleteIngredient(action.payload),
          deletePricesByIngredient(action.payload),
          deleteRecipeIngredientsByIngredient(action.payload),
        ]);
        break;
      case 'ADD_PRICE':
        await savePrice(action.payload);
        break;
      case 'UPDATE_PRICE':
        await savePrice(action.payload);
        break;
      case 'DELETE_PRICE':
        await deletePrice(action.payload);
        break;
      case 'ADD_RECIPE':
        await saveRecipe(action.payload);
        break;
      case 'UPDATE_RECIPE':
        await saveRecipe(action.payload);
        break;
      case 'DELETE_RECIPE':
        await Promise.all([
          deleteRecipe(action.payload),
          deleteRecipeIngredientsByRecipe(action.payload),
        ]);
        break;
      case 'ADD_RECIPE_INGREDIENT':
        await saveRecipeIngredient(action.payload);
        break;
      case 'UPDATE_RECIPE_INGREDIENT':
        await saveRecipeIngredient(action.payload);
        break;
      case 'DELETE_RECIPE_INGREDIENT':
        await deleteRecipeIngredient(action.payload);
        break;
      case 'SET_RECIPE_INGREDIENTS':
        // Handled separately in the provider
        break;
    }
  } catch (e) {
    console.warn('SQLite persist error:', e);
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const lsState = loadStateFromLocalStorage();
  const [state, dispatch] = useReducer(storeReducer, undefined, () => initialState);
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    loadStateFromDb().then((dbState) => {
      if (dbState) {
        dispatch({ type: 'SET_STATE', payload: dbState });
      } else if (lsState !== initialState) {
        // Migrate localStorage data to SQLite
        dispatch({ type: 'SET_STATE', payload: lsState });
        // Persist all existing data to SQLite
        Promise.all([
          ...lsState.ingredients.map(saveIngredient),
          ...lsState.prices.map(savePrice),
          ...lsState.recipes.map(saveRecipe),
          ...lsState.recipeIngredients.map(saveRecipeIngredient),
        ]).catch((e) => console.warn('SQLite migration error:', e));
      }
    });
  }, []);

  const dispatchWithPersist = useRef((action: StoreAction) => {
    dispatch(action);
    persistAction(action);
  }).current;

  useEffect(() => {
    if ('localStorage' in globalThis) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {}
    }
  }, [state]);

  return (
    <StoreContext.Provider value={{ state, dispatch: dispatchWithPersist }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
