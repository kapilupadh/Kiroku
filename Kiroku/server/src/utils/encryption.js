const crypto = require('crypto');

const ALGORITHM = 'aes-256-cbc';
// Ensure CHAT_SECRET is 32 bytes (64 hex characters)
// For dev, we can use a fallback or ensure env var is set
const SECRET_KEY = process.env.CHAT_SECRET || '0123456789abcdef0123456789abcdef'; 
const KEY = Buffer.from(SECRET_KEY, 'hex').length === 32 
    ? Buffer.from(SECRET_KEY, 'hex') 
    : crypto.createHash('sha256').update(String(SECRET_KEY)).digest();

/**
 * Encrypts a string.
 * @param {string} text 
 * @returns {object} { content: string (hex), iv: string (hex) }
 */
function encrypt(text) {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(ALGORITHM, KEY, iv);
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return {
        content: encrypted,
        iv: iv.toString('hex')
    };
}

/**
 * Decrypts a string.
 * @param {string} encryptedContent (hex)
 * @param {string} ivHex (hex)
 * @returns {string} decrypted text
 */
function decrypt(encryptedContent, ivHex) {
    const iv = Buffer.from(ivHex, 'hex');
    const decipher = crypto.createDecipheriv(ALGORITHM, KEY, iv);
    let decrypted = decipher.update(encryptedContent, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
}

module.exports = { encrypt, decrypt };
