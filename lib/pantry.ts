import { getDatabase, saveDatabase } from './db';

export interface PantryItem {
  id: number;
  name: string;
  quantity: number;
  unit: string;
  price: number | null;
  category: string | null;
  expiryDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePantryItemInput {
  name: string;
  quantity: number;
  unit: string;
  price: number | null;
  category: string | null;
  expiryDate: string | null;
}

export interface UpdatePantryItemInput {
  name?: string;
  quantity?: number;
  unit?: string;
  price?: number | null;
  category?: string | null;
  expiryDate?: string | null;
}

function rowToPantryItem(row: any[]): PantryItem {
  return {
    id: row[0],
    name: row[1],
    quantity: row[2],
    unit: row[3],
    price: row[4] !== null ? row[4] : null,
    category: row[5] || null,
    expiryDate: row[6] || null,
    createdAt: row[7],
    updatedAt: row[8],
  };
}

export async function getPantryItems(): Promise<PantryItem[]> {
  const db = await getDatabase();
  const result = db.exec('SELECT * FROM pantry_items ORDER BY createdAt DESC');
  if (result.length === 0) return [];
  return result[0].values.map(rowToPantryItem);
}

export async function getPantryItemsByCategory(): Promise<{ [category: string]: PantryItem[] }> {
  const items = await getPantryItems();
  const grouped: { [category: string]: PantryItem[] } = {};
  
  items.forEach(item => {
    const category = item.category || 'Uncategorized';
    if (!grouped[category]) {
      grouped[category] = [];
    }
    grouped[category].push(item);
  });
  
  return grouped;
}

export async function getPantryItemsThisMonth(): Promise<PantryItem[]> {
  const db = await getDatabase();
  const result = db.exec(`
    SELECT * FROM pantry_items 
    WHERE strftime('%Y-%m', createdAt) = strftime('%Y-%m', 'now')
    ORDER BY createdAt DESC
  `);
  if (result.length === 0) return [];
  return result[0].values.map(rowToPantryItem);
}

export async function getPantryStats() {
  const items = await getPantryItems();
  const thisMonth = await getPantryItemsThisMonth();
  
  const totalValue = items.reduce((sum, item) => sum + (item.price || 0), 0);
  const moneySpentThisMonth = thisMonth.reduce((sum, item) => sum + (item.price || 0), 0);
  const itemsRemaining = items.length;
  
  return {
    totalValue,
    moneySpentThisMonth,
    itemsRemaining,
    itemsThisMonth: thisMonth.length,
  };
}

export async function getPantryItemById(id: number): Promise<PantryItem | null> {
  const db = await getDatabase();
  const stmt = db.prepare('SELECT * FROM pantry_items WHERE id = ?');
  stmt.bind([id]);
  if (stmt.step()) {
    const row = stmt.getAsObject() as any;
    return {
      id: row.id,
      name: row.name,
      quantity: row.quantity,
      unit: row.unit,
      price: row.price !== null ? row.price : null,
      category: row.category || null,
      expiryDate: row.expiryDate || null,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  }
  return null;
}

export async function addPantryItem(
  input: CreatePantryItemInput
): Promise<PantryItem> {
  try {
    const db = await getDatabase();
    
    if (!db) {
      throw new Error('Database not initialized');
    }
    
    // Validate input
    if (!input.name || input.quantity === undefined || !input.unit) {
      throw new Error('Missing required fields: name, quantity, unit');
    }

    let stmt;
    try {
      stmt = db.prepare(`
        INSERT INTO pantry_items (name, quantity, unit, price, category, expiryDate, createdAt, updatedAt)
        VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
      `);
      
      stmt.run([
        input.name,
        input.quantity,
        input.unit,
        input.price !== null && input.price !== undefined ? input.price : null,
        input.category || null,
        input.expiryDate || null,
      ]);
      stmt.free();

      // Get the last inserted ID
      const lastIdResult = db.exec('SELECT last_insert_rowid() as id');
      if (!lastIdResult || lastIdResult.length === 0 || !lastIdResult[0].values || lastIdResult[0].values.length === 0) {
        throw new Error('Failed to get last insert ID');
      }
      
      const lastId = lastIdResult[0].values[0][0] as number;

      // Save database after insert
      saveDatabase();

      // Try to retrieve the item directly from database instead of using getPantryItemById
      // This avoids potential issues with database state
      const selectStmt = db.prepare('SELECT * FROM pantry_items WHERE id = ?');
      selectStmt.bind([lastId]);
      if (selectStmt.step()) {
        const row = selectStmt.getAsObject() as any;
        selectStmt.free();
        
        const item: PantryItem = {
          id: row.id,
          name: row.name,
          quantity: row.quantity,
          unit: row.unit,
          price: row.price !== null && row.price !== undefined ? row.price : null,
          category: row.category || null,
          expiryDate: row.expiryDate || null,
          createdAt: row.createdAt,
          updatedAt: row.updatedAt,
        };
        return item;
      }
      selectStmt.free();
      
      throw new Error('Failed to retrieve created item from database');
    } catch (stmtError: any) {
      if (stmt) {
        stmt.free();
      }
      console.error('Statement error:', stmtError);
      throw new Error(`Database error: ${stmtError.message || stmtError}`);
    }
  } catch (error) {
    console.error('Error in addPantryItem:', error);
    throw error;
  }
}

export async function updatePantryItem(
  id: number,
  input: UpdatePantryItemInput
): Promise<PantryItem | null> {
  const db = await getDatabase();
  
  const updates: string[] = [];
  const values: any[] = [];

  if (input.name !== undefined) {
    updates.push('name = ?');
    values.push(input.name);
  }
  if (input.quantity !== undefined) {
    updates.push('quantity = ?');
    values.push(input.quantity);
  }
  if (input.unit !== undefined) {
    updates.push('unit = ?');
    values.push(input.unit);
  }
  if (input.price !== undefined) {
    updates.push('price = ?');
    values.push(input.price !== null ? input.price : null);
  }
  if (input.category !== undefined) {
    updates.push('category = ?');
    values.push(input.category || null);
  }
  if (input.expiryDate !== undefined) {
    updates.push('expiryDate = ?');
    values.push(input.expiryDate);
  }

  if (updates.length === 0) {
    return await getPantryItemById(id);
  }

  updates.push("updatedAt = datetime('now')");
  values.push(id);

  const stmt = db.prepare(`
    UPDATE pantry_items
    SET ${updates.join(', ')}
    WHERE id = ?
  `);

  stmt.run(values);
  stmt.free();
  saveDatabase();
  return await getPantryItemById(id);
}

export async function deletePantryItem(id: number): Promise<boolean> {
  const db = await getDatabase();
  const stmt = db.prepare('DELETE FROM pantry_items WHERE id = ?');
  stmt.run([id]);
  const changes = db.getRowsModified();
  stmt.free();
  saveDatabase();
  return changes > 0;
}


