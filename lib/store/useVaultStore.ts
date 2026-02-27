import {
    decrypt,
    deriveKey,
    encrypt,
    generateSalt,
    hashMasterPassword,
    verifyMasterPassword,
} from '@/lib/crypto/encryption';
import {
    deletePassword as dbDeletePassword,
    getCategories as dbGetCategories,
    getPasswords as dbGetPasswords,
    insertPassword as dbInsertPassword,
    toggleFavorite as dbToggleFavorite,
    updatePassword as dbUpdatePassword,
    getMasterConfig,
    getPasswordCount,
    initDatabase,
    setMasterConfig,
    type Category,
    type PasswordEntry
} from '@/lib/db/database';
import { create } from 'zustand';

// Decrypted password type for in-memory use
export interface DecryptedPassword {
    id: number;
    category_id: number | null;
    name: string;
    title: string;
    username: string;
    password: string;
    notes: string | null;
    is_favorite: boolean;
    created_at: string;
    updated_at: string;
}

export interface NewPassword {
    category_id: number | null;
    name: string;
    title: string;
    username: string;
    password: string;
    notes: string | null;
}

const FREE_TIER_LIMIT = 10;

interface VaultState {
    // Auth state - key only lives in RAM
    masterKey: Buffer | null;
    isUnlocked: boolean;
    isFirstLaunch: boolean;

    // Subscription
    isPro: boolean;

    // Data
    passwords: DecryptedPassword[];
    categories: Category[];

    // Actions - Auth
    initialize: () => void;
    createMasterPassword: (password: string) => boolean;
    unlock: (password: string) => boolean;
    lock: () => void;
    changeMasterPassword: (oldPassword: string, newPassword: string) => boolean;

    // Actions - Passwords
    loadPasswords: () => void;
    addPassword: (entry: NewPassword) => { success: boolean; limitReached?: boolean };
    updatePasswordEntry: (id: number, entry: NewPassword) => boolean;
    deletePasswordEntry: (id: number) => boolean;
    togglePasswordFavorite: (id: number) => boolean;
    searchPasswords: (query: string) => DecryptedPassword[];

    // Actions - Categories
    loadCategories: () => void;

    // Actions - Subscription
    setProStatus: (isPro: boolean) => void;

    // Helpers
    canAddPassword: () => boolean;
}

/**
 * Decrypt a single password entry from DB format.
 */
function decryptEntry(entry: PasswordEntry, key: Buffer): DecryptedPassword {
    return {
        id: entry.id,
        category_id: entry.category_id,
        name: decrypt(entry.name, key),
        title: decrypt(entry.title, key),
        username: decrypt(entry.username, key),
        password: decrypt(entry.password, key),
        notes: entry.notes ? decrypt(entry.notes, key) : null,
        is_favorite: entry.is_favorite === 1,
        created_at: entry.created_at,
        updated_at: entry.updated_at,
    };
}

export const useVaultStore = create<VaultState>((set, get) => ({
    masterKey: null,
    isUnlocked: false,
    isFirstLaunch: true,
    isPro: false,
    passwords: [],
    categories: [],

    initialize: () => {
        try {
            initDatabase();
            const config = getMasterConfig();
            set({ isFirstLaunch: config === null });
        } catch (error) {
            throw new Error('Failed to initialize vault');
        }
    },

    createMasterPassword: (password: string): boolean => {
        try {
            const salt = generateSalt();
            const passwordHash = hashMasterPassword(password, salt);
            setMasterConfig(salt, passwordHash);

            const key = deriveKey(password, salt);

            set({
                masterKey: key,
                isUnlocked: true,
                isFirstLaunch: false,
            });

            // Load initial data
            get().loadCategories();
            get().loadPasswords();

            return true;
        } catch (error) {
            return false;
        }
    },

    unlock: (password: string): boolean => {
        try {
            const config = getMasterConfig();
            if (!config) return false;

            const isValid = verifyMasterPassword(
                password,
                config.salt,
                config.password_hash
            );
            if (!isValid) return false;

            const key = deriveKey(password, config.salt);

            set({
                masterKey: key,
                isUnlocked: true,
            });

            // Load data after unlock
            get().loadCategories();
            get().loadPasswords();

            return true;
        } catch (error) {
            return false;
        }
    },

    lock: () => {
        set({
            masterKey: null,
            isUnlocked: false,
            passwords: [],
        });
    },

    changeMasterPassword: (oldPassword: string, newPassword: string): boolean => {
        try {
            const config = getMasterConfig();
            if (!config) return false;

            const isValid = verifyMasterPassword(
                oldPassword,
                config.salt,
                config.password_hash
            );
            if (!isValid) return false;

            // Decrypt all passwords with old key
            const oldKey = deriveKey(oldPassword, config.salt);
            const encryptedEntries = dbGetPasswords();
            const decryptedEntries = encryptedEntries.map((e) =>
                decryptEntry(e, oldKey)
            );

            // Generate new salt and key
            const newSalt = generateSalt();
            const newHash = hashMasterPassword(newPassword, newSalt);
            const newKey = deriveKey(newPassword, newSalt);

            // Update master config
            setMasterConfig(newSalt, newHash);

            // Re-encrypt all passwords with new key
            for (const entry of decryptedEntries) {
                dbUpdatePassword(entry.id, {
                    category_id: entry.category_id,
                    name: encrypt(entry.name, newKey),
                    title: encrypt(entry.title, newKey),
                    username: encrypt(entry.username, newKey),
                    password: encrypt(entry.password, newKey),
                    notes: entry.notes ? encrypt(entry.notes, newKey) : null,
                });
            }

            set({
                masterKey: newKey,
                passwords: decryptedEntries,
            });

            return true;
        } catch (error) {
            return false;
        }
    },

    loadPasswords: () => {
        try {
            const { masterKey } = get();
            if (!masterKey) return;

            const entries = dbGetPasswords();
            const decrypted = entries.map((e) => decryptEntry(e, masterKey));
            set({ passwords: decrypted });
        } catch (error) {
            throw new Error('Failed to load passwords');
        }
    },

    addPassword: (entry: NewPassword) => {
        try {
            const { masterKey, isPro } = get();
            if (!masterKey) return { success: false };

            // Free tier limit check
            if (!isPro) {
                const count = getPasswordCount();
                if (count >= FREE_TIER_LIMIT) {
                    return { success: false, limitReached: true };
                }
            }

            const encryptedEntry = {
                category_id: entry.category_id,
                name: encrypt(entry.name, masterKey),
                title: encrypt(entry.title, masterKey),
                username: encrypt(entry.username, masterKey),
                password: encrypt(entry.password, masterKey),
                notes: entry.notes ? encrypt(entry.notes, masterKey) : null,
            };

            dbInsertPassword(encryptedEntry);
            get().loadPasswords();
            return { success: true };
        } catch (error) {
            return { success: false };
        }
    },

    updatePasswordEntry: (id: number, entry: NewPassword): boolean => {
        try {
            const { masterKey } = get();
            if (!masterKey) return false;

            const encryptedEntry = {
                category_id: entry.category_id,
                name: encrypt(entry.name, masterKey),
                title: encrypt(entry.title, masterKey),
                username: encrypt(entry.username, masterKey),
                password: encrypt(entry.password, masterKey),
                notes: entry.notes ? encrypt(entry.notes, masterKey) : null,
            };

            dbUpdatePassword(id, encryptedEntry);
            get().loadPasswords();
            return true;
        } catch (error) {
            return false;
        }
    },

    deletePasswordEntry: (id: number): boolean => {
        try {
            dbDeletePassword(id);
            get().loadPasswords();
            return true;
        } catch (error) {
            return false;
        }
    },

    togglePasswordFavorite: (id: number): boolean => {
        try {
            const { passwords } = get();
            const password = passwords.find((p) => p.id === id);
            if (!password) return false;

            dbToggleFavorite(id, !password.is_favorite);
            get().loadPasswords();
            return true;
        } catch (error) {
            return false;
        }
    },

    searchPasswords: (query: string): DecryptedPassword[] => {
        const { passwords } = get();
        if (!query.trim()) return passwords;

        const lowerQuery = query.toLowerCase();
        return passwords.filter(
            (p) =>
                p.name.toLowerCase().includes(lowerQuery)
        );
    },

    loadCategories: () => {
        try {
            const categories = dbGetCategories();
            set({ categories });
        } catch (error) {
            throw new Error('Failed to load categories');
        }
    },

    setProStatus: (isPro: boolean) => {
        set({ isPro });
    },

    canAddPassword: (): boolean => {
        const { isPro } = get();
        if (isPro) return true;

        const count = getPasswordCount();
        return count < FREE_TIER_LIMIT;
    },
}));
