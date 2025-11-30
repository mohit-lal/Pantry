-- Seed data for pantry items
INSERT OR IGNORE INTO pantry_items (name, quantity, unit, expiryDate, createdAt, updatedAt)
VALUES
  ('Milk', 2.0, 'gallons', '2024-12-31', datetime('now'), datetime('now')),
  ('Eggs', 12.0, 'pieces', '2024-12-15', datetime('now'), datetime('now')),
  ('Bread', 1.0, 'loaf', '2024-12-10', datetime('now'), datetime('now')),
  ('Butter', 0.5, 'pounds', '2024-12-20', datetime('now'), datetime('now')),
  ('Flour', 5.0, 'pounds', NULL, datetime('now'), datetime('now'));

-- Seed data for recipes
INSERT OR IGNORE INTO recipes (name, description, createdAt, updatedAt)
VALUES
  ('Chocolate Chip Cookies', 'Classic homemade chocolate chip cookies', datetime('now'), datetime('now')),
  ('Pancakes', 'Fluffy breakfast pancakes', datetime('now'), datetime('now')),
  ('Scrambled Eggs', 'Simple scrambled eggs recipe', datetime('now'), datetime('now'));


