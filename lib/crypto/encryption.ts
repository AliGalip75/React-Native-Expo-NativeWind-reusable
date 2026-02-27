import { Buffer } from 'buffer';
import QuickCrypto from 'react-native-quick-crypto';

const ALGORITHM = 'aes-256-cbc';
const IV_LENGTH = 16;
const KEY_LENGTH = 32;
const PBKDF2_ITERATIONS = 100000;
const SALT_LENGTH = 32;

/**
 * Generate a random salt for key derivation.
 */
export function generateSalt(): string {
    const salt = QuickCrypto.randomBytes(SALT_LENGTH);
    return Buffer.from(salt).toString('hex');
}

/**
 * Derive a 256-bit AES key from master password using PBKDF2.
 */
export function deriveKey(masterPassword: string, salt: string): Buffer {
    try {
        const saltBuffer = Buffer.from(salt, 'hex');
        const key = QuickCrypto.pbkdf2Sync(
            masterPassword,
            saltBuffer,
            PBKDF2_ITERATIONS,
            KEY_LENGTH,
            'sha256'
        );
        return Buffer.from(key);
    } catch (error) {
        throw new Error('Failed to derive encryption key');
    }
}

/**
 * Encrypt plaintext using AES-256-CBC.
 * Returns format: hex(iv):hex(ciphertext)
 */
export function encrypt(plaintext: string, key: Buffer): string {
    try {
        const iv = QuickCrypto.randomBytes(IV_LENGTH);
        const cipher = QuickCrypto.createCipheriv(ALGORITHM, key, iv);

        let encrypted = cipher.update(plaintext, 'utf8', 'hex');
        encrypted += cipher.final('hex');

        const ivHex = Buffer.from(iv).toString('hex');
        return `${ivHex}:${encrypted}`;
    } catch (error) {
        throw new Error('Encryption failed');
    }
}

/**
 * Decrypt ciphertext from format hex(iv):hex(ciphertext).
 */
export function decrypt(encryptedText: string, key: Buffer): string {
    try {
        const [ivHex, ciphertext] = encryptedText.split(':');
        if (!ivHex || !ciphertext) {
            throw new Error('Invalid encrypted text format');
        }

        const iv = Buffer.from(ivHex, 'hex');
        const decipher = QuickCrypto.createDecipheriv(ALGORITHM, key, iv);

        let decrypted = decipher.update(ciphertext, 'hex', 'utf8');
        decrypted += decipher.final('utf8');

        return decrypted;
    } catch (error) {
        throw new Error('Decryption failed');
    }
}

/**
 * Hash the master password for verification storage.
 * Uses PBKDF2 with a separate salt so the raw password is never stored.
 */
export function hashMasterPassword(password: string, salt: string): string {
    try {
        const saltBuffer = Buffer.from(salt, 'hex');
        const hash = QuickCrypto.pbkdf2Sync(
            password,
            saltBuffer,
            PBKDF2_ITERATIONS,
            KEY_LENGTH,
            'sha256'
        );
        return Buffer.from(hash).toString('hex');
    } catch (error) {
        throw new Error('Failed to hash master password');
    }
}

/**
 * Verify a master password against its stored hash.
 */
export function verifyMasterPassword(
    password: string,
    salt: string,
    storedHash: string
): boolean {
    try {
        const computedHash = hashMasterPassword(password, salt);
        return computedHash === storedHash;
    } catch (error) {
        return false;
    }
}
