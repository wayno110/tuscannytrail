/**
 * Enhanced Power Kids Gym Dashboard Server
 * With filtering, staff actions, and status tracking
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const initSqlJs = require('sql.js');
const fs = require('fs');

const app = express();
const PORT = 3001;

// Database path
const DB_PATH = path.join(__dirname, '..', 'data', 'tuscanytrail.db');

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

/**
 * Save database to file
 */
function saveDatabase() {
  try {
    const data = db.export();
    fs.writeFileSync(DB_PATH, data);
    return true;
  } catch (error) {
    console.error('❌ Database save error:', error.message);
    return false;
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
    
    // Escalated conversations (pending only)
    const escalatedResult = db.exec(`
      SELECT COUNT(*) as count 
      FROM conversations 
      WHERE escalated = 1 AND status = 'pending'
    `);
    const escalatedCount = escalatedResult[0]?.values[0]?.[0] || 0;
    
    // Resolved conversations
    const resolvedResult = db.exec(`
      SELECT COUNT(*) as count 
      FROM conversations 
      WHERE status = 'resolved'
    `);
    const resolvedCount = resolvedResult[0]?.values[0]?.[0] || 0;
    
    // Average confidence
    const confidenceResult = db.exec('SELECT AVG(confidence) as avg FROM conversations WHERE confidence > 0');
    const avgConfidence = confidenceResult[0]?.values[0]?.[0] || 0;
    
    res.json({
      totalMessages,
      todayMessages,
      escalatedCount,
      resolvedCount,
      avgConfidence: (avgConfidence * 100).toFixed(1)
    });
    
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * API: Get conversations with filtering
 */
app.get('/api/conversations', async (req, res) => {
  try {
    await reloadDatabase();
    
    if (!db) {
      return res.status(500).json({ error: 'Database not available' });
    }
    
    const {
      category,
      sentiment,
      status,
      phone,
      escalated
    } = req.query;
    
    // Build WHERE clause based on filters
    let whereConditions = [];
    let params = [];
    
    if (category && category !== 'all') {
      whereConditions.push('category = ?');
      params.push(category);
    }
    
    if (sentiment && sentiment !== 'all') {
      whereConditions.push('sentiment = ?');
      params.push(sentiment);
    }
    
    if (status && status !== 'all') {
      whereConditions.push('status = ?');
      params.push(status);
    }
    
    if (phone) {
      whereConditions.push('phone_number LIKE ?');
      params.push(`%${phone}%`);
    }
    
    if (escalated === 'true') {
      whereConditions.push('escalated = 1');
    }
    
    const whereClause = whereConditions.length > 0 
      ? 'WHERE ' + whereConditions.join(' AND ')
      : '';
    
    const query = `
      SELECT 
        id,
        phone_number,
        message_text,
        message_type,
        category,
        sentiment,
        confidence,
        escalated,
        status,
        staff_response,
        resolved_at,
        resolved_by,
        timestamp
      FROM conversations
      ${whereClause}
      ORDER BY timestamp DESC
      LIMIT 100
    `;
    
    const stmt = db.prepare(query);
    if (params.length > 0) {
      stmt.bind(params);
    }
    
    const conversations = [];
    while (stmt.step()) {
      const row = stmt.getAsObject();
      conversations.push(row);
    }
    stmt.free();
    
    res.json(conversations);
    
  } catch (error) {
    console.error('Error fetching conversations:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * API: Get escalated conversations (grouped by phone number)
 */
app.get('/api/escalated', async (req, res) => {
  try {
    await reloadDatabase();
    
    if (!db) {
      return res.status(500).json({ error: 'Database not available' });
    }
    
    const query = `
      SELECT 
        phone_number,
        message_text as messages,
        timestamp as last_message_time,
        category,
        sentiment,
        status,
        staff_response,
        resolved_at,
        resolved_by
      FROM conversations
      WHERE escalated = 1 
        AND message_type = 'incoming'
        AND status != 'resolved'
      ORDER BY 
        CASE status
          WHEN 'pending' THEN 1
          WHEN 'in_progress' THEN 2
        END,
        timestamp DESC
    `;
    
    const result = db.exec(query);
    
    if (!result[0]) {
      return res.json([]);
    }
    
    const columns = result[0].columns;
    const rows = result[0].values;
    
    const escalated = rows.map(row => {
      const obj = {};
      columns.forEach((col, index) => {
        obj[col] = row[index];
      });
      return obj;
    });
    
    res.json(escalated);
    
  } catch (error) {
    console.error('Error fetching escalated:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * API: Mark conversation as resolved
 */
app.post('/api/resolve', async (req, res) => {
  try {
    await reloadDatabase();
    
    if (!db) {
      return res.status(500).json({ error: 'Database not available' });
    }
    
    const { phone_number, resolved_by } = req.body;
    
    if (!phone_number) {
      return res.status(400).json({ error: 'Phone number required' });
    }
    
    const stmt = db.prepare(`
      UPDATE conversations
      SET status = 'resolved',
          resolved_at = datetime('now'),
          resolved_by = ?
      WHERE phone_number = ? AND escalated = 1
    `);
    
    stmt.bind([resolved_by || 'Staff', phone_number]);
    stmt.step();
    stmt.free();
    
    saveDatabase();
    
    res.json({ success: true, message: 'Conversation marked as resolved' });
    
  } catch (error) {
    console.error('Error resolving conversation:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * API: Add staff response
 */
app.post('/api/respond', async (req, res) => {
  try {
    await reloadDatabase();
    
    if (!db) {
      return res.status(500).json({ error: 'Database not available' });
    }
    
    const { phone_number, response, staff_name } = req.body;
    
    if (!phone_number || !response) {
      return res.status(400).json({ error: 'Phone number and response required' });
    }
    
    // Update status to in_progress and add staff response
    const stmt = db.prepare(`
      UPDATE conversations
      SET status = 'in_progress',
          staff_response = ?
      WHERE phone_number = ? AND escalated = 1
    `);
    
    stmt.bind([response, phone_number]);
    stmt.step();
    stmt.free();
    
    saveDatabase();
    
    res.json({ 
      success: true, 
      message: 'Staff response recorded. Status updated to In Progress.',
      note: 'Please send the response manually via WhatsApp to the customer.'
    });
    
  } catch (error) {
    console.error('Error adding response:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * API: Get all bookings
 */
app.get('/api/registrations', async (req, res) => {
  try {
    await reloadDatabase();
    
    if (!db) {
      return res.status(500).json({ error: 'Database not available' });
    }
    
    const result = db.exec(`
      SELECT *
      FROM registrations
      ORDER BY 
        CASE status
          WHEN 'pending' THEN 1
          WHEN 'processed' THEN 2
        END,
        created_at DESC
    `);
    
    if (!result[0]) {
      return res.json([]);
    }
    
    const columns = result[0].columns;
    const rows = result[0].values;
    
    const registrations = rows.map(row => {
      const obj = {};
      columns.forEach((col, index) => {
        obj[col] = row[index];
      });
      return obj;
    });
    
    res.json(registrations);
    
  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * API: Create new booking
 */
app.post('/api/registrations', async (req, res) => {
  try {
    await reloadDatabase();
    
    if (!db) {
      return res.status(500).json({ error: 'Database not available' });
    }
    
    const { 
      phone_number, 
      participant_name, 
      email, 
      age, 
      bike_type, 
      route_preference, 
      ticket_type,
      registration_status
    } = req.body;
    
    if (!phone_number || !participant_name) {
      return res.status(400).json({ error: 'Phone number and participant name required' });
    }
    
    const stmt = db.prepare(`
      INSERT INTO registrations (
        phone_number, 
        participant_name, 
        email, 
        age, 
        bike_type, 
        route_preference, 
        ticket_type,
        registration_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    stmt.bind([
      phone_number,
      participant_name || null,
      email || null,
      age || null,
      bike_type || null,
      route_preference || null,
      ticket_type || null,
      registration_status || 'pending'
    ]);
    stmt.step();
    stmt.free();
    
    saveDatabase();
    
    res.json({ success: true, message: 'Registration created successfully' });
    
  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * API: Mark booking as processed
 */
app.post('/api/registrations/process', async (req, res) => {
  try {
    await reloadDatabase();
    
    if (!db) {
      return res.status(500).json({ error: 'Database not available' });
    }
    
    const { id, processed_by, notes } = req.body;
    
    if (!id) {
      return res.status(400).json({ error: 'Registration ID required' });
    }
    
    const stmt = db.prepare(`
      UPDATE registrations
      SET status = 'processed',
          processed_at = datetime('now'),
          processed_by = ?,
          notes = ?
      WHERE id = ?
    `);
    
    stmt.bind([processed_by || 'Staff', notes || '', id]);
    stmt.step();
    stmt.free();
    
    saveDatabase();
    
    res.json({ success: true, message: 'Registration marked as processed' });
    
  } catch (error) {
    console.error('Error processing booking:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * API: Get category distribution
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
      GROUP BY category
      ORDER BY count DESC
    `);
    
    if (!result[0]) {
      return res.json([]);
    }
    
    const categories = result[0].values.map(row => ({
      category: row[0],
      count: row[1]
    }));
    
    res.json(categories);
    
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * API: Get sentiment distribution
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
      GROUP BY sentiment
      ORDER BY count DESC
    `);
    
    if (!result[0]) {
      return res.json([]);
    }
    
    const sentiments = result[0].values.map(row => ({
      sentiment: row[0],
      count: row[1]
    }));
    
    res.json(sentiments);
    
  } catch (error) {
    console.error('Error fetching sentiment:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * API: Send WhatsApp message
 */
app.post('/api/send-message', async (req, res) => {
  try {
    const { phoneNumber, message } = req.body;
    
    if (!phoneNumber || !message) {
      return res.status(400).json({ error: 'Phone number and message are required', success: false });
    }
    
    // Import the WhatsApp client from the main chatbot
    // Note: This requires the chatbot to be running
    let chatbot;
    try {
      chatbot = require('../index.js');
    } catch (error) {
      console.error('Error loading chatbot module:', error);
      return res.status(500).json({ 
        success: false, 
        error: 'Chatbot module not available. Please ensure the chatbot is running.' 
      });
    }
    
    // Check if sendWhatsAppMessage function exists
    if (!chatbot || typeof chatbot.sendWhatsAppMessage !== 'function') {
      return res.status(500).json({ 
        success: false, 
        error: 'WhatsApp client not initialized. Please ensure the chatbot is running and connected.' 
      });
    }
    
    // Send the message
    const result = await chatbot.sendWhatsAppMessage(phoneNumber, message);
    
    if (result && result.success) {
      // Reload database to get updated conversations
      await reloadDatabase();
      res.json({ success: true, message: 'Message sent successfully' });
    } else {
      res.status(500).json({ success: false, error: result?.error || 'Failed to send message' });
    }
    
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * API: Get demand heatmap for analytics
 */
app.get('/api/analytics/route-ticket-stats', async (req, res) => {
  try {
    await reloadDatabase();
    
    if (!db) {
      return res.json({});
    }
    
    // Query bookings with day and time information
    const query = `
      SELECT 
        preferred_date,
        preferred_time
      FROM registrations
      WHERE booking_type = 'new_booking'
        AND preferred_date IS NOT NULL
        AND preferred_time IS NOT NULL
    `;
    
    const result = db.exec(query);
    
    if (!result || result.length === 0) {
      return res.json({});
    }
    
    const registrations = result[0].values;
    const routeTicketStats = {};
    
    // Process registrations into route/ticket stats
    registrations.forEach(([route, ticket]) => {
      const key = `${route} (${ticket})`;
      routeTicketStats[key] = (routeTicketStats[key] || 0) + 1;
    });
    
    res.json(routeTicketStats);
  } catch (error) {
    console.error('Error getting demand heatmap:', error);
    res.json({});
  }
});

/**
 * API: Get AI recommendations for analytics
 */
app.get('/api/analytics/high-demand-alerts', async (req, res) => {
  try {
    await reloadDatabase();
    
    if (!db) {
      return res.json([]);
    }
    
    // Get booking statistics
    const query = `
      SELECT 
        class_type,
        preferred_date,
        preferred_time,
        COUNT(*) as count
      FROM registrations
      WHERE booking_type = 'new_booking'
      GROUP BY class_type, preferred_date, preferred_time
      HAVING count >= 3
      ORDER BY count DESC
      LIMIT 5
    `;
    
    const result = db.exec(query);
    
    if (!result || result.length === 0) {
      return res.json([]);
    }
    
    const hotspots = result[0].values;
    const recommendations = [];
    
    hotspots.forEach(([route, ticket, count]) => {
      recommendations.push({
        title: `High Demand: ${ticket} Ticket for ${route} Route`,
        description: `${count} registrations detected. Ensure sufficient resources and support for this route/ticket combination.`,
        metric1Value: `${count}`,
        metric1Label: 'Registrations',
        metric2Value: `${ticket}`,
        metric2Label: 'Ticket Type',
        priority: 'HIGH',
        priorityColor: '#f56565'
      });
    });
    
    res.json(recommendations);
  } catch (error) {
    console.error('Error getting recommendations:', error);
    res.json([]);
  }
});

/**
 * API: Get class popularity for analytics
 */
app.get('/api/analytics/route-popularity', async (req, res) => {
  try {
    await reloadDatabase();
    
    if (!db) {
      return res.json([]);
    }
    
    const query = `
      SELECT 
        class_type as className,
        COUNT(*) as count
      FROM registrations
      WHERE booking_type = 'new_booking'
        AND class_type IS NOT NULL
      GROUP BY class_type
      ORDER BY count DESC
    `;
    
    const result = db.exec(query);
    
    if (!result || result.length === 0) {
      return res.json([]);
    }
    
    const popularity = result[0].values.map(([routeName, count]) => ({
      routeName,
      count
    }));
    
    res.json(popularity);
  } catch (error) {
    console.error('Error getting class popularity:', error);
    res.json([]);
  }
});

/**
 * API: Get location preferences for analytics
 */
app.get('/api/analytics/ticket-preferences', async (req, res) => {
  try {
    await reloadDatabase();
    
    if (!db) {
      return res.json([]);
    }
    
    const query = `
      SELECT 
        location,
        COUNT(*) as count
      FROM registrations
      WHERE booking_type = 'new_booking'
        AND location IS NOT NULL
      GROUP BY location
      ORDER BY count DESC
    `;
    
    const result = db.exec(query);
    
    if (!result || result.length === 0) {
      return res.json([]);
    }
    
    const total = result[0].values.reduce((sum, [, count]) => sum + count, 0);
    
    const tickets = result[0].values.map(([ticket_type, count]) => ({
      ticket_type,
      count,
      percentage: Math.round((count / total) * 100)
    }));
    
    res.json(locations);
  } catch (error) {
    console.error('Error getting location preferences:', error);
    res.json([]);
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
