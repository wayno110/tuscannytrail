/**
 * Database Schema for Power Kids Gym WhatsApp Chatbot
 * Clean rewrite with proper field definitions
 */

const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

let db = null;

/**
 * Initialize database with proper schema
 */
async function initializeDatabase(dbPath) {
  try {
    const SQL = await initSqlJs();
    
    // Check if database file exists
    let buffer;
    if (fs.existsSync(dbPath)) {
      console.log('✓ Loading existing database from:', dbPath);
      buffer = fs.readFileSync(dbPath);
      db = new SQL.Database(buffer);
    } else {
      console.log('✓ Creating new database at:', dbPath);
      db = new SQL.Database();
    }

    // Create conversations table
    db.run(`
      CREATE TABLE IF NOT EXISTS conversations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        phone_number TEXT NOT NULL,
        message_text TEXT NOT NULL,
        message_type TEXT NOT NULL,
        category TEXT DEFAULT 'general',
        sentiment TEXT DEFAULT 'neutral',
        confidence REAL DEFAULT 0.85,
        escalated INTEGER DEFAULT 0,
        status TEXT DEFAULT 'pending',
        staff_response TEXT,
        resolved_at DATETIME,
        resolved_by TEXT,
        timestamp TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
// Create registrations table
    db.run(`
      CREATE TABLE IF NOT EXISTS registrations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        phone_number TEXT NOT NULL,
        participant_name TEXT,
        email TEXT,
        age INTEGER,
        bike_type TEXT,
        route_preference TEXT,
        ticket_type TEXT,
        registration_status TEXT DEFAULT 'guided',
        notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    // Add new columns if they don't exist (for existing databases)
    try {
      db.run(`ALTER TABLE conversations ADD COLUMN status TEXT DEFAULT 'pending'`);
    } catch (e) { /* Column already exists */ }
    
    try {
      db.run(`ALTER TABLE conversations ADD COLUMN staff_response TEXT`);
    } catch (e) { /* Column already exists */ }
    
    try {
      db.run(`ALTER TABLE conversations ADD COLUMN resolved_at DATETIME`);
    } catch (e) { /* Column already exists */ }
    
    try {
      db.run(`ALTER TABLE conversations ADD COLUMN resolved_by TEXT`);
    } catch (e) { /* Column already exists */ }
    
    // Removed old table alterations

    // Create leads table
    db.run(`
      CREATE TABLE IF NOT EXISTS leads (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        phone_number TEXT UNIQUE NOT NULL,
        child_age_years INTEGER,
        child_age_months INTEGER,
        total_age_months INTEGER,
        recommended_class TEXT,
        interaction_count INTEGER DEFAULT 1,
        last_message TEXT,
        last_interaction DATETIME DEFAULT CURRENT_TIMESTAMP,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create indexes for better query performance
    db.run(`CREATE INDEX IF NOT EXISTS idx_conversations_phone ON conversations(phone_number)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_conversations_timestamp ON conversations(timestamp)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_leads_phone ON leads(phone_number)`);

    console.log('✓ Database schema created/verified');

    // Save database to file
    saveDatabase(dbPath);

    return db;
  } catch (error) {
    console.error('❌ Database initialization error:', error);
    throw error;
  }
}

/**
 * Save database to file
 */
function saveDatabase(dbPath) {
  if (!db) return;
  
  try {
    const data = db.export();
    const dir = path.dirname(dbPath);
    
    // Create directory if it doesn't exist
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    
    fs.writeFileSync(dbPath, data);
  } catch (error) {
    console.error('❌ Error saving database:', error.message);
  }
}

/**
 * Get database instance
 */
function getDatabase() {
  return db;
}

/**
 * Prepare and execute SQL statement
 */
function prepare(sql) {
  if (!db) {
    throw new Error('Database not initialized');
  }
  return db.prepare(sql);
}

/**
 * Execute SQL statement
 */
function run(sql, params = []) {
  if (!db) {
    throw new Error('Database not initialized');
  }
  return db.run(sql, params);
}

/**
 * Execute SQL query and return results
 */
function exec(sql) {
  if (!db) {
    throw new Error('Database not initialized');
  }
  return db.exec(sql);
}

/**
 * Close database connection
 */
function close() {
  if (db) {
    db.close();
    db = null;
  }
}

module.exports = {
  initializeDatabase,
  saveDatabase,
  getDatabase,
  prepare,
  run,
  exec,
  close
};
