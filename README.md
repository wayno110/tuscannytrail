# Power Kids Gym WhatsApp Chatbot - Complete Rewrite

**Clean, production-ready WhatsApp chatbot with real-time analytics dashboard**

---

## ✨ Features

### **Chatbot:**
- ✅ Intelligent menu navigation with state tracking
- ✅ Automatic age extraction and class recommendations
- ✅ Lead tracking and conversation logging
- ✅ Sentiment analysis and escalation detection
- ✅ 8 main menu options + dynamic submenus
- ✅ Proper database integration

### **Dashboard:**
- ✅ Real-time analytics (auto-refresh every 30 seconds)
- ✅ Total messages, today's messages, escalations
- ✅ Average AI confidence scores
- ✅ Unique users tracking (7 days)
- ✅ Inquiry categories breakdown
- ✅ Customer sentiment analysis
- ✅ Recent conversations with full details
- ✅ Beautiful, responsive UI

---

## 🚀 Quick Start

### **1. Install Dependencies**

```powershell
npm install
```

### **2. Start the Chatbot**

```powershell
npm start
```

Scan the QR code with WhatsApp to connect.

### **3. Start the Dashboard** (in a NEW terminal)

```powershell
npm run dashboard
```

Open your browser: **http://localhost:3001**

---

## 📁 Project Structure

```
powerkids-chatbot-rewrite/
├── index.js                          # Main chatbot
├── config/
│   └── database-schema-sqljs.js      # Database schema
├── utils/
│   └── conversation-state.js         # State management
├── dashboard/
│   ├── server.js                     # Dashboard API server
│   └── public/
│       └── index.html                # Dashboard UI
├── data/
│   └── powerkids.db                  # SQLite database (auto-created)
├── package.json
└── README.md
```

---

## 🗄️ Database Schema

### **conversations table:**
- `id` - Auto-increment primary key
- `phone_number` - Customer phone number
- `message_text` - Full message content
- `message_type` - 'incoming' or 'outgoing'
- `category` - Message category (general, booking, pricing, etc.)
- `sentiment` - Sentiment analysis (positive, neutral, negative)
- `confidence` - AI confidence score (0-1)
- `escalated` - Whether conversation was escalated (0 or 1)
- `timestamp` - ISO timestamp
- `created_at` - Database creation time

### **leads table:**
- `id` - Auto-increment primary key
- `phone_number` - Customer phone number (unique)
- `child_age_years` - Child's age in years
- `child_age_months` - Additional months
- `total_age_months` - Total age in months
- `recommended_class` - Recommended class name
- `interaction_count` - Number of interactions
- `last_message` - Last message from customer
- `last_interaction` - Last interaction timestamp
- `created_at` - Lead creation time
- `updated_at` - Last update time

---

## 🎯 Menu Structure

### **Main Menu (8 options):**
1. 📚 General Enquiries
2. 👶 Class Options by Age Group
3. 🎯 Skill Level
4. 📅 Class Booking
5. 🔄 Change/Cancel Booking
6. 💰 Billing & Pricing
7. 📍 Locations & Contact
8. 👋 Talk to a Human

### **Submenus:**
After selecting options 1, 2, or 3, users get follow-up options:
- 1️⃣ Book a Trial Class
- 2️⃣ See Full Schedule
- 3️⃣ View Pricing
- 4️⃣ Back to Main Menu

---

## 🧠 Age-Based Class Recommendations

The chatbot automatically detects child age from messages like:
- "My child is 2 years old"
- "She's 18 months"
- "He's 3.5 years old"

**Class Mapping:**
- **6-10 months** → SLIDERS
- **11-17 months** → CRAWLERS
- **18m-2.5y** → GLIDERS
- **2-3 years** → GALLOPING TWOS
- **3 years** → POWER KIDS
- **4.5-6 years** → POWER GYMNASTICS
- **5.5-10 years** → SUPER POWER GYMNASTICS

---

## 📊 Dashboard Features

### **Stats Cards:**
- Total Messages (all time)
- Today's Messages
- Escalated Conversations
- Average AI Confidence
- Unique Users (last 7 days)

### **Charts:**
- Inquiry Categories breakdown (bar chart)
- Customer Sentiment distribution (bar chart)

### **Recent Conversations:**
- Last 15 conversations
- Shows: phone number, message, category, sentiment, confidence
- Highlights escalated conversations in red

### **Auto-Refresh:**
- Updates every 30 seconds automatically
- Manual refresh button available

---

## 🐛 Troubleshooting

### **Dashboard shows "Error loading dashboard":**

Make sure the chatbot is running and has created the database:
```powershell
npm start
```

Wait for "✅ Database ready" message.

### **Port 3001 already in use:**

Edit `dashboard/server.js` and change:
```javascript
const PORT = 3001;
```
to another port number (e.g., 3002, 4000, etc.)

### **WhatsApp won't connect:**

1. Make sure you're using a valid WhatsApp account
2. Scan the QR code within 30 seconds
3. Don't close the terminal while scanning
4. If it fails, delete `.wwebjs_auth` folder and try again

### **Database not updating:**

The database saves automatically after each message. If you don't see updates:
1. Check that the chatbot is still running
2. Refresh the dashboard (click 🔄 Refresh button)
3. Check `data/powerkids.db` file exists

---

## 🎓 For Your Capstone Presentation

### **Demo Flow:**

1. **Show the chatbot** - WhatsApp conversation on your phone
2. **Show the dashboard** - Real-time analytics on your laptop
3. **Send test messages** - Demonstrate intelligent responses
4. **Refresh dashboard** - Show real-time updates
5. **Highlight features:**
   - Age extraction and class recommendations
   - Menu navigation with state tracking
   - Sentiment analysis
   - Lead tracking
   - Escalation system

### **Key Talking Points:**

- ✅ **Intelligent Conversational AI** - Understands natural language
- ✅ **State Management** - Remembers menu context
- ✅ **Lead Tracking** - Captures customer information automatically
- ✅ **Real-Time Analytics** - Dashboard updates every 30 seconds
- ✅ **Sentiment Analysis** - Tracks customer satisfaction
- ✅ **Escalation System** - Flags complaints automatically
- ✅ **Production-Ready** - Clean code, proper error handling

---

## 📝 What's Different from the Old Version?

### **Fixed Issues:**
1. ✅ Menu navigation now works correctly (submenu state tracking)
2. ✅ Dashboard displays all data properly (no more "undefined")
3. ✅ Database fields match between chatbot and dashboard
4. ✅ Real-time updates work reliably
5. ✅ Cleaner code structure
6. ✅ Better error handling

### **Improvements:**
1. ✅ Simplified state management
2. ✅ Proper database schema
3. ✅ Better logging
4. ✅ More reliable dashboard queries
5. ✅ Cleaner UI design
6. ✅ Auto-refresh functionality

---

## 🎉 You're All Set!

Your chatbot is now production-ready with:
- ✅ Smart menu navigation
- ✅ Intelligent age detection
- ✅ Real-time analytics dashboard
- ✅ Complete conversation tracking
- ✅ Professional UI design

Perfect for your BCG RISE 2.0 capstone presentation! 🚀

---

## 📞 Support

For questions or issues, contact the development team.

Good luck with your presentation! 🎓
