/**
 * SQLite table schemas for VaultNote.
 * Field-level encryption is applied at the application layer, not DB level.
 */

// Stores master password verification data and salt
export const CREATE_MASTER_CONFIG_TABLE = `
  CREATE TABLE IF NOT EXISTS master_config (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    salt TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`;

// Stores encrypted password entries
// name, title, username, password, notes are encrypted at the app layer
export const CREATE_PASSWORDS_TABLE = `
  CREATE TABLE IF NOT EXISTS passwords (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category_id INTEGER,
    name TEXT NOT NULL,
    title TEXT NOT NULL,
    username TEXT NOT NULL,
    password TEXT NOT NULL,
    notes TEXT,
    is_favorite INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
  );
`;

// Stores password categories
export const CREATE_CATEGORIES_TABLE = `
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    icon TEXT NOT NULL DEFAULT 'folder',
    color TEXT NOT NULL DEFAULT '#6366f1',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`;

// Default categories to insert on first launch
export const DEFAULT_CATEGORIES = [
    { name: 'Social Media', icon: 'share-2', color: '#3b82f6' },
    { name: 'Email', icon: 'mail', color: '#ef4444' },
    { name: 'Banking', icon: 'landmark', color: '#22c55e' },
    { name: 'Shopping', icon: 'shopping-cart', color: '#f59e0b' },
    { name: 'Gaming', icon: 'gamepad-2', color: '#8b5cf6' },
    { name: 'Other', icon: 'folder', color: '#6b7280' },
];
