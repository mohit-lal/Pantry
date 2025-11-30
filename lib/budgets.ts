import { getDatabase, saveDatabase } from './db';
import { getPantryItems } from './pantry';

export interface Budget {
  id: number;
  name: string;
  amount: number;
  category: string | null;
  startDate: string;
  endDate: string;
  budgetType: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBudgetInput {
  name: string;
  amount: number;
  category: string | null;
  startDate: string;
  endDate: string;
  budgetType: string;
}

export interface UpdateBudgetInput {
  name?: string;
  amount?: number;
  category?: string | null;
  startDate?: string;
  endDate?: string;
  budgetType?: string;
}

export interface BudgetStatus {
  budget: Budget;
  spent: number;
  remaining: number;
  percentage: number;
  isOverBudget: boolean;
  categorySpending?: { [category: string]: number };
}

function rowToBudget(row: any[]): Budget {
  return {
    id: row[0],
    name: row[1],
    amount: row[2],
    category: row[3] || null,
    startDate: row[4],
    endDate: row[5],
    budgetType: row[6] || 'monthly',
    createdAt: row[7],
    updatedAt: row[8],
  };
}

export async function getBudgets(): Promise<Budget[]> {
  const db = await getDatabase();
  const result = db.exec('SELECT * FROM budgets ORDER BY createdAt DESC');
  if (result.length === 0) return [];
  return result[0].values.map(rowToBudget);
}

export async function getBudgetById(id: number): Promise<Budget | null> {
  const db = await getDatabase();
  const stmt = db.prepare('SELECT * FROM budgets WHERE id = ?');
  stmt.bind([id]);
  if (stmt.step()) {
    const row = stmt.getAsObject() as any;
    return {
      id: row.id,
      name: row.name,
      amount: row.amount,
      category: row.category || null,
      startDate: row.startDate,
      endDate: row.endDate,
      budgetType: row.budgetType || 'monthly',
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  }
  return null;
}

export async function getActiveBudgets(): Promise<Budget[]> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  const result = db.exec(`
    SELECT * FROM budgets 
    WHERE startDate <= ? AND endDate >= ?
    ORDER BY createdAt DESC
  `);
  if (result.length === 0) return [];
  return result[0].values
    .map(rowToBudget)
    .filter(budget => {
      const start = new Date(budget.startDate);
      const end = new Date(budget.endDate);
      const nowDate = new Date(now);
      return nowDate >= start && nowDate <= end;
    });
}

export async function addBudget(input: CreateBudgetInput): Promise<Budget> {
  const db = await getDatabase();
  
  const stmt = db.prepare(`
    INSERT INTO budgets (name, amount, category, startDate, endDate, budgetType, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
  `);
  
  stmt.run([
    input.name,
    input.amount,
    input.category || null,
    input.startDate,
    input.endDate,
    input.budgetType || 'monthly',
  ]);
  stmt.free();
  saveDatabase();

  const lastIdResult = db.exec('SELECT last_insert_rowid() as id');
  const lastId = lastIdResult[0].values[0][0] as number;

  const selectStmt = db.prepare('SELECT * FROM budgets WHERE id = ?');
  selectStmt.bind([lastId]);
  if (selectStmt.step()) {
    const row = selectStmt.getAsObject() as any;
    selectStmt.free();
    return {
      id: row.id,
      name: row.name,
      amount: row.amount,
      category: row.category || null,
      startDate: row.startDate,
      endDate: row.endDate,
      budgetType: row.budgetType || 'monthly',
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  }
  selectStmt.free();
  throw new Error('Failed to retrieve created budget');
}

export async function updateBudget(
  id: number,
  input: UpdateBudgetInput
): Promise<Budget | null> {
  const db = await getDatabase();
  
  const updates: string[] = [];
  const values: any[] = [];

  if (input.name !== undefined) {
    updates.push('name = ?');
    values.push(input.name);
  }
  if (input.amount !== undefined) {
    updates.push('amount = ?');
    values.push(input.amount);
  }
  if (input.category !== undefined) {
    updates.push('category = ?');
    values.push(input.category || null);
  }
  if (input.startDate !== undefined) {
    updates.push('startDate = ?');
    values.push(input.startDate);
  }
  if (input.endDate !== undefined) {
    updates.push('endDate = ?');
    values.push(input.endDate);
  }
  if (input.budgetType !== undefined) {
    updates.push('budgetType = ?');
    values.push(input.budgetType);
  }

  if (updates.length === 0) {
    return await getBudgetById(id);
  }

  updates.push("updatedAt = datetime('now')");
  values.push(id);

  const stmt = db.prepare(`
    UPDATE budgets
    SET ${updates.join(', ')}
    WHERE id = ?
  `);

  stmt.run(values);
  stmt.free();
  saveDatabase();
  return await getBudgetById(id);
}

export async function deleteBudget(id: number): Promise<boolean> {
  const db = await getDatabase();
  const stmt = db.prepare('DELETE FROM budgets WHERE id = ?');
  stmt.run([id]);
  const changes = db.getRowsModified();
  stmt.free();
  saveDatabase();
  return changes > 0;
}

export async function getBudgetStatus(budgetId: number): Promise<BudgetStatus | null> {
  const budget = await getBudgetById(budgetId);
  if (!budget) return null;

  const items = await getPantryItems();
  const startDate = new Date(budget.startDate);
  const endDate = new Date(budget.endDate);

  // Filter items within budget period
  const itemsInPeriod = items.filter(item => {
    if (!item.price) return false;
    const itemDate = new Date(item.createdAt);
    return itemDate >= startDate && itemDate <= endDate;
  });

  // Calculate total spent
  let totalSpent = 0;
  const categorySpending: { [category: string]: number } = {};

  itemsInPeriod.forEach(item => {
    if (item.price) {
      // If budget has a category, only count items in that category
      if (budget.category) {
        if (item.category === budget.category) {
          totalSpent += item.price;
          categorySpending[item.category || 'Uncategorized'] = 
            (categorySpending[item.category || 'Uncategorized'] || 0) + item.price;
        }
      } else {
        // No category filter, count all items
        totalSpent += item.price;
        const cat = item.category || 'Uncategorized';
        categorySpending[cat] = (categorySpending[cat] || 0) + item.price;
      }
    }
  });

  const remaining = budget.amount - totalSpent;
  const percentage = (totalSpent / budget.amount) * 100;
  const isOverBudget = totalSpent > budget.amount;

  return {
    budget,
    spent: totalSpent,
    remaining,
    percentage,
    isOverBudget,
    categorySpending: Object.keys(categorySpending).length > 0 ? categorySpending : undefined,
  };
}

export async function getAllBudgetStatuses(): Promise<BudgetStatus[]> {
  const budgets = await getActiveBudgets();
  const statuses: BudgetStatus[] = [];

  for (const budget of budgets) {
    const status = await getBudgetStatus(budget.id);
    if (status) {
      statuses.push(status);
    }
  }

  return statuses;
}

export async function getCategorySpending(
  startDate?: string,
  endDate?: string
): Promise<{ [category: string]: number }> {
  const items = await getPantryItems();
  const categorySpending: { [category: string]: number } = {};

  items.forEach(item => {
    if (item.price) {
      // Filter by date if provided
      if (startDate && endDate) {
        const itemDate = new Date(item.createdAt);
        const start = new Date(startDate);
        const end = new Date(endDate);
        if (itemDate < start || itemDate > end) {
          return;
        }
      }

      const category = item.category || 'Uncategorized';
      categorySpending[category] = (categorySpending[category] || 0) + item.price;
    }
  });

  return categorySpending;
}

