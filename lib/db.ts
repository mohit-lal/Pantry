import path from 'path';
import fs from 'fs';

const dbPath = path.join(process.cwd(), 'pantry.db');

// Initialize database and run schema if needed
// Note: In serverless environments, we need to reload the database each time
let db: any = null;
let sqlJs: any = null;
let initPromise: Promise<any> | null = null;
let schemaInitialized = false;

async function initializeSqlJs() {
  if (sqlJs) {
    return sqlJs;
  }
  
  if (initPromise) {
    return initPromise;
  }

  // Dynamic import to avoid issues with Next.js
  initPromise = (async () => {
    try {
      // Use dynamic import for sql.js to avoid Next.js bundling issues
      // This prevents the "Cannot set properties of undefined" error
      const sqlJsModule = await import('sql.js');
      const initSqlJs = sqlJsModule.default;
      
      if (!initSqlJs) {
        throw new Error('sql.js default export not found');
      }
      
      // Initialize sql.js - for Node.js, we can call it directly
      // The result is an object with Database constructor
      const SQL = await initSqlJs();
      
      if (!SQL || !SQL.Database) {
        throw new Error('sql.js Database constructor not found');
      }
      
      sqlJs = SQL;
      return SQL;
    } catch (error) {
      console.error('Error initializing sql.js:', error);
      throw error;
    }
  })();

  return initPromise;
}

export async function getDatabase(): Promise<any> {
  try {
    // Initialize sql.js
    if (!sqlJs) {
      await initializeSqlJs();
    }

    if (!sqlJs || !sqlJs.Database) {
      throw new Error('Failed to initialize sql.js or Database constructor not available');
    }

    // In Next.js serverless, we need to reload the database each time
    // Close existing database if it exists
    if (db) {
      try {
        db.close();
      } catch (e) {
        // Ignore close errors
      }
      db = null;
    }

    // Create database file if it doesn't exist
    const dbDir = path.dirname(dbPath);
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }

    // Load existing database or create new one
    if (fs.existsSync(dbPath)) {
      try {
        const buffer = fs.readFileSync(dbPath);
        // Convert Buffer to Uint8Array for sql.js
        const uint8Array = new Uint8Array(buffer);
        db = new sqlJs.Database(uint8Array);
      } catch (error) {
        console.error('Error loading database file, creating new one:', error);
        db = new sqlJs.Database();
      }
    } else {
      db = new sqlJs.Database();
    }

    // Ensure schema is initialized (reset flag for new database instance)
    schemaInitialized = false;
    await ensureSchema();

    return db;
  } catch (error) {
    console.error('Error in getDatabase:', error);
    throw error;
  }
}

async function ensureSchema() {
  if (!db || schemaInitialized) {
    return;
  }

  const schemaPath = path.join(process.cwd(), 'sql', 'schema.sql');
  if (!fs.existsSync(schemaPath)) {
    console.warn('Schema file not found');
    return;
  }

  try {
    // Check if pantry_items table exists
    const tables = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name='pantry_items'");
    if (tables.length === 0 || tables[0].values.length === 0) {
      // Tables don't exist, run schema
      const schema = fs.readFileSync(schemaPath, 'utf-8');
      // Split schema by semicolons and run each statement
      const statements = schema.split(';').filter(s => s.trim().length > 0);
      for (const statement of statements) {
        if (statement.trim()) {
          try {
            db.run(statement);
          } catch (stmtError) {
            console.error('Error running statement:', statement, stmtError);
          }
        }
      }
      // Save after creating schema
      saveDatabase();
      schemaInitialized = true;
    } else {
      // Table exists, check if price and category columns exist and add them if missing
      try {
        db.exec("SELECT price, category FROM pantry_items LIMIT 1");
      } catch (error) {
        // Check and add price column if missing
        try {
          db.exec("SELECT price FROM pantry_items LIMIT 1");
        } catch (priceError) {
          try {
            db.run("ALTER TABLE pantry_items ADD COLUMN price REAL");
            saveDatabase();
          } catch (alterError: any) {
            if (!alterError.message?.includes('duplicate column')) {
              console.log('Error adding price column:', alterError);
            }
          }
        }
        
        // Check and add category column if missing
        try {
          db.exec("SELECT category FROM pantry_items LIMIT 1");
        } catch (categoryError) {
          try {
            db.run("ALTER TABLE pantry_items ADD COLUMN category TEXT");
            saveDatabase();
          } catch (alterError: any) {
            if (!alterError.message?.includes('duplicate column')) {
              console.log('Error adding category column:', alterError);
            }
          }
        }
      }
      
      // Check if budgets table exists
      const budgetTables = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name='budgets'");
      if (budgetTables.length === 0 || budgetTables[0].values.length === 0) {
        // Create budgets table
        db.run(`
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
          )
        `);
        saveDatabase();
      }
      
      // Check if recipes table has new columns
      try {
        db.exec("SELECT instructions, servings, prepTime, cookTime FROM recipes LIMIT 1");
      } catch (error) {
        try {
          db.run("ALTER TABLE recipes ADD COLUMN instructions TEXT");
          db.run("ALTER TABLE recipes ADD COLUMN servings INTEGER");
          db.run("ALTER TABLE recipes ADD COLUMN prepTime INTEGER");
          db.run("ALTER TABLE recipes ADD COLUMN cookTime INTEGER");
          saveDatabase();
        } catch (alterError: any) {
          // Columns might already exist
        }
      }
      
      // Check if recipe_ingredients has optional column
      try {
        db.exec("SELECT optional FROM recipe_ingredients LIMIT 1");
      } catch (error) {
        try {
          db.run("ALTER TABLE recipe_ingredients ADD COLUMN optional INTEGER DEFAULT 0");
          saveDatabase();
        } catch (alterError: any) {
          // Column might already exist
        }
      }
      
      schemaInitialized = true;
    }
  } catch (error) {
    console.error('Error ensuring schema:', error);
    // Try to run basic schema
    try {
      const schema = fs.readFileSync(schemaPath, 'utf-8');
      const statements = schema.split(';').filter(s => s.trim().length > 0);
      for (const statement of statements) {
        if (statement.trim()) {
          try {
            db.run(statement);
          } catch (stmtError) {
            // Ignore individual statement errors
          }
        }
      }
      saveDatabase();
      schemaInitialized = true;
    } catch (schemaError) {
      console.error('Error running schema statements:', schemaError);
      // Don't throw, let it try on next request
    }
  }
}

export function saveDatabase() {
  if (db) {
    try {
      const data = db.export();
      const buffer = Buffer.from(data);
      fs.writeFileSync(dbPath, buffer);
    } catch (error) {
      console.error('Error saving database:', error);
      throw error;
    }
  }
}

export function closeDatabase() {
  if (db) {
    saveDatabase();
    db.close();
    db = null;
  }
}


