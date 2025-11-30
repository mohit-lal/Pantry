-- Pantry Items Table
CREATE TABLE IF NOT EXISTS pantry_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  quantity REAL NOT NULL,
  unit TEXT NOT NULL,
  price REAL,
  category TEXT,
  expiryDate TEXT,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

-- Recipes Table
CREATE TABLE IF NOT EXISTS recipes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT,
  instructions TEXT,
  servings INTEGER,
  prepTime INTEGER,
  cookTime INTEGER,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

-- Recipe Ingredients Table
CREATE TABLE IF NOT EXISTS recipe_ingredients (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  recipeId INTEGER NOT NULL,
  pantryItemId INTEGER,
  name TEXT NOT NULL,
  quantity REAL NOT NULL,
  unit TEXT NOT NULL,
  optional INTEGER DEFAULT 0,
  FOREIGN KEY (recipeId) REFERENCES recipes(id) ON DELETE CASCADE,
  FOREIGN KEY (pantryItemId) REFERENCES pantry_items(id) ON DELETE SET NULL
);

-- Budgets Table
CREATE TABLE IF NOT EXISTS budgets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  amount REAL NOT NULL,
  category TEXT,
  startDate TEXT NOT NULL,
  endDate TEXT NOT NULL,
  budgetType TEXT NOT NULL DEFAULT 'monthly',
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);


