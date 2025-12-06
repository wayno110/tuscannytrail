const { getTranslation } = require('./language');
const { getCurrentMenu, setMenu, resetToMain, getBookingData, setBookingData } = require('./conversation-state');
const { run, saveDatabase } = require('../config/database-schema-sqljs');
const path = require('path');

// Global database path (for saving)
const DB_PATH = path.join(__dirname, '..', 'data', 'tuscanytrail.db');

/**
 * Generates the main menu message using the current language.
 * @param {string} phoneNumber - The user's phone number.
 * @returns {string} The main menu message.
 */
function getMainMenu(phoneNumber) {
    const langCode = 'en'; // Placeholder, actual langCode comes from index.js
    const T = (key, replacements) => getTranslation(langCode, key, replacements);
    
    const welcome = T('WELCOME_MESSAGE');
    const prompt = T('MAIN_MENU_PROMPT');
    const options = T('MAIN_MENU_OPTIONS');

    let menu = `${welcome}\n\n${prompt}\n`;
    options.forEach((option, index) => {
        menu += `${index + 1}️⃣ ${option}\n`;
    });

    return menu;
}

/**
 * Handles the main menu options (1-9).
 * @param {string} input - The user's input (1-9).
 * @param {string} phoneNumber - The user's phone number.
 * @param {string} langCode - The user's language code.
 * @returns {string} The response message.
 */
function handleMainMenuOption(input, phoneNumber, langCode) {
    const T = (key, replacements) => getTranslation(langCode, key, replacements);
    const option = parseInt(input);

    switch (option) {
        case 1: // About Tuscany Trail
            return T('RAG_ANSWER_PREFIX') + "The Tuscany Trail is the biggest bikepacking event in the world. It is a 'no race' event for gravel and MTB bikes, offering two loop routes: 445 km (Classic) or 160 km (Newbie). It's an adventure of freedom and discovery through unique landscapes and medieval villages of Tuscany." + "\n\n" + T('MAIN_MENU_PROMPT');
        
        case 2: // Registration & Tickets
            setMenu(phoneNumber, 'REGISTRATION_TICKET_TYPE');
            return T('REGISTRATION_START');

        case 3: // Route Information
            return T('RAG_ANSWER_PREFIX') + "The main route is 445 km with 5300m elevation gain. There is also a shorter 160 km 'Newbie' route. Both routes are provided as a fixed GPS track. The optional Chianti Detour adds 100 km." + "\n\n" + T('MAIN_MENU_PROMPT');

        case 4: // Accommodations & Base Camps
            return T('RAG_ANSWER_PREFIX') + "You manage your own stops and overnight stays. Base Camps are provided along the route exclusively for participants, where you can pitch your tent or sleep in covered structures for free or at discounted prices." + "\n\n" + T('MAIN_MENU_PROMPT');

        case 5: // FAQ
            setMenu(phoneNumber, 'RAG_QUERY');
            return T('FAQ_PROMPT');

        case 6: // Pricing & Packages
            return T('RAG_ANSWER_PREFIX') + "Pricing depends on the ticket type and registration date. The Classic Ticket is €199-229, and the No Stress Ticket is €99-129. Early registration is recommended due to limited spots." + "\n\n" + T('MAIN_MENU_PROMPT');

        case 7: // Contact & Support
            return T('CONTACT_PROMPT');

        case 8: // Language Selection
            setMenu(phoneNumber, 'LANGUAGE_SELECTION');
            return T('LANGUAGE_SELECTION_PROMPT');

        case 9: // Talk to a Human
            // This is handled in index.js to log the escalation
            return T('ESCALATION_PROMPT');

        default:
            return T('INVALID_INPUT');
    }
}

/**
 * Handles the multi-step registration flow.
 * @param {string} text - The user's input.
 * @param {string} currentMenu - The current conversation state.
 * @param {string} phoneNumber - The user's phone number.
 * @param {string} langCode - The user's language code.
 * @returns {string} The response message.
 */
function handleRegistrationFlow(text, currentMenu, phoneNumber, langCode) {
    const T = (key, replacements) => getTranslation(langCode, key, replacements);
    const input = text.toLowerCase().trim();
    let data = getBookingData(phoneNumber);

    switch (currentMenu) {
        case 'REGISTRATION_TICKET_TYPE':
            if (input === 'classic' || input === 'no stress') {
                setBookingData(phoneNumber, 'ticket_type', input);
                setMenu(phoneNumber, 'REGISTRATION_NAME');
                return T('REGISTRATION_TICKET_CONFIRM', { ticket_type: input.toUpperCase() });
            }
            return T('INVALID_INPUT') + " " + T('REGISTRATION_START');

        case 'REGISTRATION_NAME':
            setBookingData(phoneNumber, 'participant_name', text);
            setMenu(phoneNumber, 'REGISTRATION_EMAIL');
            return T('REGISTRATION_NAME_CONFIRM', { name: text });

        case 'REGISTRATION_EMAIL':
            // Basic email validation (can be enhanced)
            if (!text.includes('@') || !text.includes('.')) {
                return T('INVALID_INPUT') + " Please enter a valid email address.";
            }
            setBookingData(phoneNumber, 'email', text);
            setMenu(phoneNumber, 'REGISTRATION_AGE');
            return T('REGISTRATION_EMAIL_CONFIRM');

        case 'REGISTRATION_AGE':
            const age = parseInt(input);
            if (isNaN(age) || age < 18 || age > 100) {
                return T('INVALID_INPUT') + " Please enter a valid age (e.g., 35).";
            }
            setBookingData(phoneNumber, 'age', age);
            setMenu(phoneNumber, 'REGISTRATION_BIKE');
            return T('REGISTRATION_AGE_CONFIRM');

        case 'REGISTRATION_BIKE':
            setBookingData(phoneNumber, 'bike_type', text);
            setMenu(phoneNumber, 'REGISTRATION_ROUTE');
            return T('REGISTRATION_BIKE_CONFIRM');

        case 'REGISTRATION_ROUTE':
            if (input.includes('classic') || input.includes('445') || input.includes('newbie') || input.includes('160')) {
                setBookingData(phoneNumber, 'route_preference', text);
                setMenu(phoneNumber, 'REGISTRATION_CONFIRM');
                data = getBookingData(phoneNumber); // Refresh data
                return T('REGISTRATION_ROUTE_CONFIRM', {
                    ticket_type: data.ticket_type.toUpperCase(),
                    name: data.participant_name,
                    email: data.email,
                    age: data.age,
                    bike_type: data.bike_type,
                    route_preference: data.route_preference
                });
            }
            return T('INVALID_INPUT') + " Please specify 'Classic 445km' or 'Newbie 160km'.";

        case 'REGISTRATION_CONFIRM':
            if (input === 'yes' || input === 'si') {
                // Save to database
                saveRegistration(phoneNumber, data);
                resetToMain(phoneNumber);
                return T('REGISTRATION_COMPLETE');
            } else if (input === 'no') {
                setBookingData(phoneNumber, 'ticket_type', null); // Clear state
                resetToMain(phoneNumber);
                return T('REGISTRATION_RESTART');
            }
            return T('INVALID_INPUT') + " Please type 'Yes' or 'No'.";

        default:
            resetToMain(phoneNumber);
            return getMainMenu(phoneNumber);
    }
}

/**
 * Saves the registration data to the database.
 * @param {string} phoneNumber - The user's phone number.
 * @param {object} data - The registration data object.
 */
function saveRegistration(phoneNumber, data) {
    try {
        run(
            `INSERT INTO registrations (
                phone_number, participant_name, email, age,
                bike_type, route_preference, ticket_type, registration_status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                phoneNumber,
                data.participant_name || null,
                data.email || null,
                data.age || null,
                data.bike_type || null,
                data.route_preference || null,
                data.ticket_type || null,
                'guided'
            ]
        );
        saveDatabase(DB_PATH);
        console.log(`  ✓ Registration saved for ${phoneNumber}`);
    } catch (error) {
        console.error(`  ✗ Error saving registration:`, error.message);
    }
}

module.exports = {
    getMainMenu,
    handleMainMenuOption,
    handleRegistrationFlow,
    saveRegistration
};
