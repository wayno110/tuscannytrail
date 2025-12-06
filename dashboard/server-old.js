/**
 * Power Kids Gym Dashboard Server
 * Real-time analytics for WhatsApp chatbot
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const initSqlJs = require('sql.js');
const fs = require('fs');

const app = express();
const PORT = 3001;

// Database path
const DB_PATH = path.join(__dirname, '..', 'data', 'powerkids.db');

let db = null;

/**
 * Initialize database connection
 */
async function initDatabase() {
  try {
    const SQL = await initSqlJs();
    
    if (!fs.existsSync(DB_PATH)) {
      console.log('⚠️  Database not found. Please run the chatbot first to create it.');
      return null;
    }
    
    const buffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(buffer);
    
    console.log('✅ Dashboard connected to database');
    return db;
  } catch (error) {
    console.error('❌ Database connection error:', error.message);
    return null;
  }
}

/**
 * Reload database from file (for real-time updates)
 */
async function reloadDatabase() {
  if (!fs.existsSync(DB_PATH)) {
    return null;
  }
  
  try {
    const SQL = await initSqlJs();
    const buffer = fs.readFileSync(DB_PATH);
    
    if (db) {
      db.close();
    }
    
    db = new SQL.Database(buffer);
    return db;
  } catch (error) {
    console.error('❌ Database reload error:', error.message);
    return null;
  }
}

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

/**
 * API: Get dashboard statistics
 */
app.get('/api/stats', async (req, res) => {
  try {
    await reloadDatabase();
    
    if (!db) {
      return res.status(500).json({ error: 'Database not available' });
    }
    
    // Total messages
    const totalResult = db.exec('SELECT COUNT(*) as count FROM conversations');
    const totalMessages = totalResult[0]?.values[0]?.[0] || 0;
    
    // Today's messages
    const todayResult = db.exec(`
      SELECT COUNT(*) as count 
      FROM conversations 
      WHERE date(timestamp) = date('now')
    `);
    const todayMessages = todayResult[0]?.values[0]?.[0] || 0;
    
    // Escalated conversations
    const escalatedResult = db.exec('SELECT COUNT(*) as count FROM conversations WHERE escalated = 1');
    const escalatedCount = escalatedResult[0]?.values[0]?.[0] || 0;
    
    // Average confidence
    const confidenceResult = db.exec('SELECT AVG(confidence) as avg FROM conversations WHERE confidence > 0');
    const avgConfidence = confidenceResult[0]?.values[0]?.[0] || 0.85;
    
    // Unique users (last 7 days)
    const usersResult = db.exec(`
      SELECT COUNT(DISTINCT phone_number) as count 
      FROM conversations 
      WHERE date(timestamp) >= date('now', '-7 days')
    `);
    const uniqueUsers = usersResult[0]?.values[0]?.[0] || 0;
    
    res.json({
      totalMessages,
      todayMessages,
      escalatedCount,
      avgConfidence: Math.round(avgConfidence * 100),
      uniqueUsers
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * API: Get category breakdown
 */
app.get('/api/categories', async (req, res) => {
  try {
    await reloadDatabase();
    
    if (!db) {
      return res.status(500).json({ error: 'Database not available' });
    }
    
    const result = db.exec(`
      SELECT category, COUNT(*) as count 
      FROM conversations 
      WHERE category IS NOT NULL AND category != ''
      GROUP BY category 
      ORDER BY count DESC
    `);
    
    const categories = {};
    if (result[0]) {
      result[0].values.forEach(row => {
        categories[row[0]] = row[1];
      });
    }
    
    res.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * API: Get sentiment breakdown
 */
app.get('/api/sentiment', async (req, res) => {
  try {
    await reloadDatabase();
    
    if (!db) {
      return res.status(500).json({ error: 'Database not available' });
    }
    
    const result = db.exec(`
      SELECT sentiment, COUNT(*) as count 
      FROM conversations 
      WHERE sentiment IS NOT NULL AND sentiment != ''
      GROUP BY sentiment
    `);
    
    const sentiment = {};
    if (result[0]) {
      result[0].values.forEach(row => {
        sentiment[row[0]] = row[1];
      });
    }
    
    res.json(sentiment);
  } catch (error) {
    console.error('Error fetching sentiment:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * API: Get recent conversations
 */
app.get('/api/conversations', async (req, res) => {
  try {
    await reloadDatabase();
    
    if (!db) {
      return res.status(500).json({ error: 'Database not available' });
    }
    
    const result = db.exec(`
      SELECT 
        phone_number,
        message_text,
        message_type,
        category,
        sentiment,
        confidence,
        escalated,
        timestamp
      FROM conversations 
      ORDER BY timestamp DESC 
      LIMIT 20
    `);
    
    const conversations = [];
    if (result[0]) {
      result[0].values.forEach(row => {
        conversations.push({
          phoneNumber: row[0],
          messageText: row[1],
          messageType: row[2],
          category: row[3] || 'general',
          sentiment: row[4] || 'neutral',
          confidence: row[5] || 0.85,
          escalated: row[6] === 1,
          timestamp: row[7]
        });
      });
    }
    
    res.json(conversations);
  } catch (error) {
    console.error('Error fetching conversations:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * API: Get leads
 */
app.get('/api/leads', async (req, res) => {
  try {
    await reloadDatabase();
    
    if (!db) {
      return res.status(500).json({ error: 'Database not available' });
    }
    
    const result = db.exec(`
      SELECT 
        phone_number,
        child_age_years,
        child_age_months,
        recommended_class,
        interaction_count,
        last_message,
        last_interaction
      FROM leads 
      ORDER BY last_interaction DESC 
      LIMIT 10
    `);
    
    const leads = [];
    if (result[0]) {
      result[0].values.forEach(row => {
        leads.push({
          phoneNumber: row[0],
          childAgeYears: row[1],
          childAgeMonths: row[2],
          recommendedClass: row[3],
          interactionCount: row[4],
          lastMessage: row[5],
          lastInteraction: row[6]
        });
      });
    }
    
    res.json(leads);
  } catch (error) {
    console.error('Error fetching leads:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * Start server
 */
async function startServer() {
  await initDatabase();
  
  app.listen(PORT, () => {
    console.log(`\n📊 Dashboard running at: http://localhost:${PORT}`);
    console.log(`📊 Or access via: http://127.0.0.1:${PORT}\n`);
  });
}

startServer();
