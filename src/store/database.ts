import * as SQLite from 'expo-sqlite';

import type { Ingredient, Price, Recipe, RecipeIngredient } from '@/types';

let db: SQLite.SQLiteDatabase | null = null;

export async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!db) {
    db = await SQLite.openDatabaseAsync('costo_recetas.db');
    await migrateDb(db);
  }
  return db;
}

async function migrateDb(database: SQLite.SQLiteDatabase) {
  await database.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS ingredients (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      defaultUnit TEXT NOT NULL,
      createdAt INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS prices (
      id TEXT PRIMARY KEY NOT NULL,
      ingredientId TEXT NOT NULL,
      cost REAL NOT NULL,
      amount REAL NOT NULL,
      unit TEXT NOT NULL,
      supplier TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      createdAt INTEGER NOT NULL,
      FOREIGN KEY (ingredientId) REFERENCES ingredients(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS recipes (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      instructions TEXT NOT NULL DEFAULT '',
      servings INTEGER NOT NULL DEFAULT 1,
      createdAt INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS recipe_ingredients (
      id TEXT PRIMARY KEY NOT NULL,
      recipeId TEXT NOT NULL,
      ingredientId TEXT NOT NULL,
      quantity REAL NOT NULL,
      unit TEXT NOT NULL,
      selectedPriceId TEXT,
      FOREIGN KEY (recipeId) REFERENCES recipes(id) ON DELETE CASCADE,
      FOREIGN KEY (ingredientId) REFERENCES ingredients(id) ON DELETE CASCADE
    );
  `);
}

export async function loadIngredients(): Promise<Ingredient[]> {
  const database = await getDb();
  return database.getAllAsync<Ingredient>('SELECT * FROM ingredients ORDER BY createdAt DESC');
}

export async function loadPrices(): Promise<Price[]> {
  const database = await getDb();
  return database.getAllAsync<Price>('SELECT * FROM prices ORDER BY createdAt DESC');
}

export async function loadRecipes(): Promise<Recipe[]> {
  const database = await getDb();
  return database.getAllAsync<Recipe>('SELECT * FROM recipes ORDER BY createdAt DESC');
}

export async function loadRecipeIngredients(): Promise<RecipeIngredient[]> {
  const database = await getDb();
  return database.getAllAsync<RecipeIngredient>('SELECT * FROM recipe_ingredients');
}

export async function saveIngredient(ingredient: Ingredient): Promise<void> {
  const database = await getDb();
  await database.runAsync(
    `INSERT OR REPLACE INTO ingredients (id, name, category, defaultUnit, createdAt)
     VALUES (?, ?, ?, ?, ?)`,
    ingredient.id,
    ingredient.name,
    ingredient.category,
    ingredient.defaultUnit,
    ingredient.createdAt,
  );
}

export async function deleteIngredient(id: string): Promise<void> {
  const database = await getDb();
  await database.runAsync('DELETE FROM ingredients WHERE id = ?', id);
}

export async function savePrice(price: Price): Promise<void> {
  const database = await getDb();
  await database.runAsync(
    `INSERT OR REPLACE INTO prices (id, ingredientId, cost, amount, unit, supplier, notes, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    price.id,
    price.ingredientId,
    price.cost,
    price.amount,
    price.unit,
    price.supplier,
    price.notes,
    price.createdAt,
  );
}

export async function deletePrice(id: string): Promise<void> {
  const database = await getDb();
  await database.runAsync('DELETE FROM prices WHERE id = ?', id);
}

export async function saveRecipe(recipe: Recipe): Promise<void> {
  const database = await getDb();
  await database.runAsync(
    `INSERT OR REPLACE INTO recipes (id, name, instructions, servings, createdAt)
     VALUES (?, ?, ?, ?, ?)`,
    recipe.id,
    recipe.name,
    recipe.instructions,
    recipe.servings,
    recipe.createdAt,
  );
}

export async function deleteRecipe(id: string): Promise<void> {
  const database = await getDb();
  await database.runAsync('DELETE FROM recipes WHERE id = ?', id);
}

export async function saveRecipeIngredient(ri: RecipeIngredient): Promise<void> {
  const database = await getDb();
  await database.runAsync(
    `INSERT OR REPLACE INTO recipe_ingredients (id, recipeId, ingredientId, quantity, unit, selectedPriceId)
     VALUES (?, ?, ?, ?, ?, ?)`,
    ri.id,
    ri.recipeId,
    ri.ingredientId,
    ri.quantity,
    ri.unit,
    ri.selectedPriceId,
  );
}

export async function deleteRecipeIngredient(id: string): Promise<void> {
  const database = await getDb();
  await database.runAsync('DELETE FROM recipe_ingredients WHERE id = ?', id);
}

export async function deletePricesByIngredient(ingredientId: string): Promise<void> {
  const database = await getDb();
  await database.runAsync('DELETE FROM prices WHERE ingredientId = ?', ingredientId);
}

export async function deleteRecipeIngredientsByRecipe(recipeId: string): Promise<void> {
  const database = await getDb();
  await database.runAsync('DELETE FROM recipe_ingredients WHERE recipeId = ?', recipeId);
}

export async function deleteRecipeIngredientsByIngredient(ingredientId: string): Promise<void> {
  const database = await getDb();
  await database.runAsync('DELETE FROM recipe_ingredients WHERE ingredientId = ?', ingredientId);
}
