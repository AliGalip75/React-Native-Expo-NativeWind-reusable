import * as SQLite from 'expo-sqlite';
import {
    CREATE_CATEGORIES_TABLE,
    CREATE_MASTER_CONFIG_TABLE,
    CREATE_PASSWORDS_TABLE,
    DEFAULT_CATEGORIES,
} from './schema';

// Types
export interface MasterConfig {
    salt: string;
    password_hash: string;
}

export interface PasswordEntry {
    id: number;
    category_id: number | null;
    name: string;
    title: string;
    username: string;
    password: string;
    notes: string | null;
    is_favorite: number;
    created_at: string;
    updated_at: string;
}

export interface Category {
    id: number;
    name: string;
    icon: string;
    color: string;
    created_at: string;
}

export interface NewPasswordEntry {
    category_id: number | null;
    name: string;
    title: string;
    username: string;
    password: string;
    notes: string | null;
}

let db: SQLite.SQLiteDatabase | null = null;

/**
 * Open and initialize the database. Creates tables if they don't exist.
 */
export function initDatabase(): SQLite.SQLiteDatabase {
    try {
        if (db) return db;

        db = SQLite.openDatabaseSync('vaultnote.db');

        db.execSync(CREATE_MASTER_CONFIG_TABLE);
        db.execSync(CREATE_CATEGORIES_TABLE);
        db.execSync(CREATE_PASSWORDS_TABLE);

        // Seed default categories if none exist
        const categoryCount = db.getFirstSync<{ count: number }>(
            'SELECT COUNT(*) as count FROM categories'
        );
        if (categoryCount && categoryCount.count === 0) {
            for (const cat of DEFAULT_CATEGORIES) {
                db.runSync(
                    'INSERT INTO categories (name, icon, color) VALUES (?, ?, ?)',
                    [cat.name, cat.icon, cat.color]
                );
            }
        }

        return db;
    } catch (error) {
        throw new Error('Failed to initialize database');
    }
}

/**
 * Get the database instance, initializing if needed.
 */
function getDb(): SQLite.SQLiteDatabase {
    if (!db) {
        return initDatabase();
    }
    return db;
}

// ─── Master Config ───────────────────────────────────────────────

export function getMasterConfig(): MasterConfig | null {
    try {
        const row = getDb().getFirstSync<MasterConfig>(
            'SELECT salt, password_hash FROM master_config WHERE id = 1'
        );
        return row ?? null;
    } catch (error) {
        throw new Error('Failed to get master config');
    }
}

export function setMasterConfig(salt: string, passwordHash: string): void {
    try {
        const existing = getMasterConfig();
        if (existing) {
            getDb().runSync(
                `UPDATE master_config SET salt = ?, password_hash = ?, updated_at = datetime('now') WHERE id = 1`,
                [salt, passwordHash]
            );
        } else {
            getDb().runSync(
                'INSERT INTO master_config (id, salt, password_hash) VALUES (1, ?, ?)',
                [salt, passwordHash]
            );
        }
    } catch (error) {
        throw new Error('Failed to set master config');
    }
}

// ─── Passwords ───────────────────────────────────────────────────

export function getPasswords(): PasswordEntry[] {
    try {
        return getDb().getAllSync<PasswordEntry>(
            'SELECT * FROM passwords ORDER BY updated_at DESC'
        );
    } catch (error) {
        throw new Error('Failed to get passwords');
    }
}

export function getPasswordById(id: number): PasswordEntry | null {
    try {
        const row = getDb().getFirstSync<PasswordEntry>(
            'SELECT * FROM passwords WHERE id = ?',
            [id]
        );
        return row ?? null;
    } catch (error) {
        throw new Error('Failed to get password');
    }
}

export function insertPassword(entry: NewPasswordEntry): number {
    try {
        const result = getDb().runSync(
            `INSERT INTO passwords (category_id, name, title, username, password, notes)
       VALUES (?, ?, ?, ?, ?, ?)`,
            [
                entry.category_id,
                entry.name,
                entry.title,
                entry.username,
                entry.password,
                entry.notes,
            ]
        );
        return result.lastInsertRowId;
    } catch (error) {
        throw new Error('Failed to insert password');
    }
}

export function updatePassword(
    id: number,
    entry: NewPasswordEntry
): void {
    try {
        getDb().runSync(
            `UPDATE passwords
       SET category_id = ?, name = ?, title = ?, username = ?, password = ?, notes = ?, updated_at = datetime('now')
       WHERE id = ?`,
            [
                entry.category_id,
                entry.name,
                entry.title,
                entry.username,
                entry.password,
                entry.notes,
                id,
            ]
        );
    } catch (error) {
        throw new Error('Failed to update password');
    }
}

export function toggleFavorite(id: number, isFavorite: boolean): void {
    try {
        getDb().runSync(
            `UPDATE passwords SET is_favorite = ?, updated_at = datetime('now') WHERE id = ?`,
            [isFavorite ? 1 : 0, id]
        );
    } catch (error) {
        throw new Error('Failed to toggle favorite');
    }
}

export function deletePassword(id: number): void {
    try {
        getDb().runSync('DELETE FROM passwords WHERE id = ?', [id]);
    } catch (error) {
        throw new Error('Failed to delete password');
    }
}

export function getPasswordCount(): number {
    try {
        const row = getDb().getFirstSync<{ count: number }>(
            'SELECT COUNT(*) as count FROM passwords'
        );
        return row?.count ?? 0;
    } catch (error) {
        throw new Error('Failed to get password count');
    }
}

// ─── Categories ──────────────────────────────────────────────────

export function getCategories(): Category[] {
    try {
        return getDb().getAllSync<Category>(
            'SELECT * FROM categories ORDER BY name ASC'
        );
    } catch (error) {
        throw new Error('Failed to get categories');
    }
}

export function insertCategory(
    name: string,
    icon: string,
    color: string
): number {
    try {
        const result = getDb().runSync(
            'INSERT INTO categories (name, icon, color) VALUES (?, ?, ?)',
            [name, icon, color]
        );
        return result.lastInsertRowId;
    } catch (error) {
        throw new Error('Failed to insert category');
    }
}

export function deleteCategory(id: number): void {
    try {
        getDb().runSync('DELETE FROM categories WHERE id = ?', [id]);
    } catch (error) {
        throw new Error('Failed to delete category');
    }
}
