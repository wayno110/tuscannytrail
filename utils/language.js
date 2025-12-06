const fs = require('fs');
const path = require('path');

const languages = {
    'en': 'English',
    'it': 'Italiano'
};

const translations = {};

/**
 * Loads all translation files from the lang directory.
 */
function loadTranslations() {
    const langDir = path.join(__dirname, 'lang');
    for (const langCode in languages) {
        const filePath = path.join(langDir, `${langCode}.json`);
        try {
            const content = fs.readFileSync(filePath, 'utf8');
            translations[langCode] = JSON.parse(content);
        } catch (error) {
            console.error(`Error loading translation for ${langCode}:`, error.message);
            translations[langCode] = {};
        }
    }
}

/**
 * Gets a translated string for a given key and language code.
 * Falls back to English if the key is missing in the target language.
 *
 * @param {string} langCode - The language code (e.g., 'en', 'it').
 * @param {string} key - The translation key.
 * @param {object} [replacements={}] - Optional key-value pairs for string replacement.
 * @returns {string} The translated string.
 */
function getTranslation(langCode, key, replacements = {}) {
    let text = translations[langCode]?.[key] || translations['en']?.[key] || `[MISSING_TRANSLATION:${key}]`;

    // Apply replacements
    for (const [placeholder, value] of Object.entries(replacements)) {
        const regex = new RegExp(`{{${placeholder}}}`, 'g');
        text = text.replace(regex, value);
    }

    return text;
}

/**
 * Placeholder for a more advanced language detection function.
 * For now, it defaults to English.
 * In a real-world scenario with Meta API, this would use user's locale.
 *
 * @param {string} phoneNumber - The user's phone number.
 * @returns {string} The detected language code.
 */
function detectLanguage(phoneNumber) {
    // TODO: Implement actual language detection based on user's locale from Meta API
    // For now, default to English.
    return 'en';
}

// Load translations on startup
loadTranslations();

module.exports = {
    languages,
    getTranslation,
    detectLanguage,
    loadTranslations
};
