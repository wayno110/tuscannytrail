/**
 * Tuscany Trail WhatsApp Chatbot
 * Customized from Power Kids Gym prototype for registration and RAG-powered FAQ.
 */

require('dotenv').config();
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const path = require('path');
const { initializeDatabase, saveDatabase, run, exec } = require('./config/database-schema-sqljs');
const { getTranslation, detectLanguage } = require('./utils/language');
const { getState, setMenu, getCurrentMenu, resetToMain, setBookingData, getBookingData, clearBookingData } = require('./utils/conversation-state');
const { getMainMenu, handleMainMenuOption, handleRegistrationFlow } = require('./utils/tuscany-flow');
const { initializeRAG, queryRAG } = require('./utils/rag-engine');

// Global language state
let userLanguage = {}; // { 'phone_number': 'lang_code' }
let db = null;
const DB_PATH = path.join(__dirname, 'data', 'tuscanytrail.db');

// Global RAG instance
let ragChain = null;

/**
 * Initialize WhatsApp client
 */
const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: {
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  }
});

/**
 * QR Code for login
 */
client.on('qr', (qr) => {
  console.log('\n📱 Scan this QR code with WhatsApp:\n');
  qrcode.generate(qr, { small: true });
  console.log('\n');
});

/**
 * Client ready
 */
client.on('ready', async () => {
  console.log('✅ WhatsApp client is ready!');
  console.log('📞 Listening for messages...\n');

  // Initialize database
  try {
    db = await initializeDatabase(DB_PATH);
    console.log('✅ Database ready');
  } catch (error) {
    console.error('❌ Database initialization failed:', error.message);
  }

  // Initialize RAG
  try {
    ragChain = await initializeRAG();
    if (ragChain) {
      console.log('✅ RAG system ready\n');
    } else {
      console.log('⚠️  RAG disabled (no API key)\n');
    }
  } catch (error) {
    console.error('❌ RAG initialization failed:', error.message);
    console.log('⚠️  Continuing without RAG\n');
  }
});

/**
 * Handle incoming messages
 */
client.on('message', async (msg) => {
  try {
    const phoneNumber = msg.from.replace('@c.us', '');
    const langCode = userLanguage[phoneNumber] || detectLanguage(phoneNumber);
    const T = (key, replacements) => getTranslation(langCode, key, replacements);
    const messageText = msg.body.trim();
    const timestamp = new Date().toISOString();

    console.log(`\n📨 From ${phoneNumber}: ${messageText}`);

    // Check for "human" or "operatore" keyword to escalate
    const lowerText = messageText.toLowerCase();
    if (lowerText === 'human' || lowerText === 'operatore' || lowerText === '9') {
      await msg.reply(T('ESCALATION_PROMPT'));
      run('UPDATE conversations SET escalated = 1 WHERE phone_number = ? AND status = ?', [phoneNumber, 'pending']);
      saveDatabase(DB_PATH);
      return;
    }

    // --- Sentiment Analysis (Placeholder - requires external service) ---
    // For now, we'll assume neutral unless a specific escalation keyword is used
    const sentiment = 'neutral';
    const category = 'general';
    const isEscalated = 0;

    // Log incoming message
    logMessage(phoneNumber, messageText, 'incoming', timestamp, category, sentiment, 0.85, isEscalated);

    // Update lead tracking
    updateLead(phoneNumber, messageText);

    // Get response based on menu state
    const response = await getResponse(messageText, phoneNumber, langCode);

    // Send response
    await msg.reply(response);
    console.log(`  ✓ Response sent`);

    // Log outgoing message
    logMessage(phoneNumber, response, 'outgoing', new Date().toISOString(), category, 'neutral', 0.85, 0);

    // Save database after each interaction
    saveDatabase(DB_PATH);

  } catch (error) {
    console.error('❌ Error:', error.message);
    await msg.reply('Sorry, I encountered an error. Please try again or type "menu".');
  }
});

/**
 * Get response based on message and menu state
 */
async function getResponse(text, phoneNumber, langCode) {
  const input = text.toLowerCase().trim();
  const currentMenu = getCurrentMenu(phoneNumber);
  const T = (key, replacements) => getTranslation(langCode, key, replacements);

  console.log(`  [Menu] Current: ${currentMenu}, Input: "${input}"`);

  // Handle "Back to Main Menu" - '0' is the new back button
  if (input === '0' && currentMenu !== 'main') {
    resetToMain(phoneNumber);
    return getMainMenu(phoneNumber);
  }

  // Main menu trigger
  if (input === 'hi' || input === 'hello' || input === 'menu') {
    resetToMain(phoneNumber);
    return getMainMenu(phoneNumber);
  }

  // Registration flow handling
  if (currentMenu.startsWith('REGISTRATION_')) {
    return handleRegistrationFlow(text, currentMenu, phoneNumber, langCode);
  }

  // Handle numbered options (1-9)
  if (/^[1-9]$/.test(input) && currentMenu === 'main') {
    return handleMainMenuOption(input, phoneNumber, langCode);
  }

  // Handle Language Selection
  if (currentMenu === 'LANGUAGE_SELECTION') {
    if (input === '1') {
      userLanguage[phoneNumber] = 'en';
      resetToMain(phoneNumber);
      return T('LANGUAGE_SET_EN') + '\n\n' + getMainMenu(phoneNumber);
    } else if (input === '2') {
      userLanguage[phoneNumber] = 'it';
      resetToMain(phoneNumber);
      return T('LANGUAGE_SET_IT') + '\n\n' + getMainMenu(phoneNumber);
    } else {
      return T('INVALID_INPUT');
    }
  }

  // Try RAG for non-menu questions (if in RAG_QUERY state)
  if (ragChain && currentMenu === 'RAG_QUERY') {
    console.log('  [RAG] Querying knowledge base...');
    const ragResult = await queryRAG(ragChain, text);

    if (ragResult.answer) {
      console.log(`  [RAG] Confidence: ${ragResult.confidence}`);
      resetToMain(phoneNumber);
      return T('RAG_ANSWER_PREFIX') + ragResult.answer + '\n\n' + getMainMenu(phoneNumber);
    } else {
      resetToMain(phoneNumber);
      return T('RAG_NO_ANSWER') + '\n\n' + getMainMenu(phoneNumber);
    }
  }

  // Default: show main menu for general inquiries
  resetToMain(phoneNumber);
  return getMainMenu(phoneNumber);
}

/**
 * Log message to database
 */
function logMessage(phoneNumber, messageText, messageType, timestamp, category = 'general', sentiment = 'neutral', confidence = 0.85, escalated = 0) {
  if (!db) return;

  try {
    run(`
      INSERT INTO conversations (phone_number, message_text, message_type, category, sentiment, confidence, escalated, timestamp)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [phoneNumber, messageText, messageType, category, sentiment, confidence, escalated, timestamp]);
  } catch (error) {
    console.error('  ⚠️  Logging error:', error.message);
  }
}

/**
 * Update lead information
 */
function updateLead(phoneNumber, messageText) {
  if (!db) return;

  try {
    // Check if lead exists
    const result = exec(`SELECT phone_number FROM leads WHERE phone_number = '${phoneNumber}'`);

    if (result.length === 0 || result[0].values.length === 0) {
      // Create new lead
      run(`
        INSERT INTO leads (phone_number, interaction_count, last_message, last_interaction)
        VALUES (?, 1, ?, datetime('now'))
      `, [phoneNumber, messageText]);
    } else {
      // Update existing lead
      run(`
        UPDATE leads
        SET interaction_count = interaction_count + 1,
            last_message = ?,
            last_interaction = datetime('now'),
            updated_at = datetime('now')
        WHERE phone_number = ?
      `, [messageText, phoneNumber]);
    }
  } catch (error) {
    console.error('  ⚠️  Lead update error:', error.message);
  }
}

// --- Placeholder Functions (for Power Kids remnants) ---
// These are kept to avoid errors from missing imports/calls in other files,
// but their logic is now minimal or non-existent.

function analyzeSentiment(text) { return 'neutral'; }
function categorizeMessage(text) { return 'general'; }

// --- End Placeholder Functions ---

client.initialize();
