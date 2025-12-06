# Power Kids Gym Chatbot - Option A Quick Start Guide

## 🚀 What's New

This package includes **3 major improvements**:

1. ✅ **Bug Fixes**
   - "9.45am" no longer parsed as age
   - Ages > 10 years refer to staff

2. ✅ **WhatsApp Response from Dashboard**
   - Staff can send messages directly to customers

3. ✅ **Improved Booking Flow**
   - 6-step process with schedule validation
   - Location selection → Class → Day → Time → Names → Confirm

---

## 📦 Installation

### **Step 1: Extract Package**
```bash
# Extract to your desired location
unzip powerkids-chatbot-OPTION-A-COMPLETE.zip
cd powerkids-rewrite
```

### **Step 2: Install Dependencies**
```bash
npm install --legacy-peer-deps
```

### **Step 3: Configure Environment**
```bash
# Your .env file should already have:
OPENAI_API_KEY=your_key_here
```

---

## 🎯 Running the System

### **Terminal 1: Start Chatbot**
```bash
npm start
```

**Expected Output:**
```
🚀 Starting Power Kids Gym WhatsApp Chatbot...

📱 Scan this QR code with WhatsApp:
[QR CODE APPEARS HERE]

✅ WhatsApp client is ready!
✅ Database ready
✅ RAG system ready

📞 Listening for messages...
```

### **Terminal 2: Start Dashboard**
```bash
npm run dashboard
```

**Expected Output:**
```
📊 Dashboard running at: http://localhost:3001
```

**Open browser:** http://localhost:3001

---

## 🧪 Testing the New Features

### **Test 1: Age Detection Bug Fix**

Send these messages to your WhatsApp number:

1. **Test time format:**
   ```
   Glider Class, Next Monday at 9.45am please
   ```
   ✅ **Expected:** Should NOT extract age, should ask for booking details

2. **Test age > 10 years:**
   ```
   My child is 100 years old
   ```
   ✅ **Expected:** Should refer to staff with contact numbers

3. **Test normal age:**
   ```
   My child is 5 years old
   ```
   ✅ **Expected:** Should recommend POWER GYMNASTICS

---

### **Test 2: WhatsApp Response from Dashboard**

1. **Send a complaint:**
   ```
   The equipment is dirty and unsafe
   ```

2. **Check Dashboard:**
   - Open http://localhost:3001
   - Go to "Escalated Conversations" tab
   - You should see your message

3. **Respond from Dashboard:**
   - Click "Respond" button
   - Type: "Thank you for letting us know. We'll address this immediately."
   - Click "Send"

4. **Check WhatsApp:**
   - You should receive the message on WhatsApp
   - ✅ **Expected:** Message delivered successfully

---

### **Test 3: Improved Booking Flow**

1. **Start booking:**
   ```
   menu
   ```
   Select: `4` (Class Booking)
   Select: `1` (Request Manual Booking)

2. **Step 1: Location**
   ```
   1
   ```
   ✅ **Expected:** Shows list of classes at UE Square

3. **Step 2: Class**
   ```
   3
   ```
   (Select GLIDERS)
   ✅ **Expected:** Shows available days for GLIDERS

4. **Step 3: Day**
   ```
   1
   ```
   (Select first available day)
   ✅ **Expected:** Shows available time slots

5. **Step 4: Time**
   ```
   1
   ```
   (Select first time slot)
   ✅ **Expected:** Asks for names

6. **Step 5: Names**
   ```
   John Tan, Emma Tan
   ```
   ✅ **Expected:** Shows booking summary

7. **Step 6: Confirm**
   ```
   1
   ```
   ✅ **Expected:** Booking submitted, confirmation message

8. **Check Dashboard:**
   - Go to "Bookings" tab
   - You should see your booking with all details

---

## 📊 Dashboard Features

### **Overview Tab**
- Total messages
- Today's messages
- Escalated conversations (pending)
- Resolved conversations
- Average confidence score

### **Conversations Tab**
- All customer conversations
- Filter by category and sentiment
- View message history

### **Escalated Conversations Tab**
- Complaints and urgent issues
- **NEW:** Send WhatsApp responses
- Mark as resolved
- Status tracking

### **Bookings Tab**
- All booking requests
- **NEW:** Location information
- Class, day, time details
- Parent and child names

---

## 🔧 Troubleshooting

### **Issue: QR Code Not Appearing**
**Solution:**
```bash
# Delete auth folder and restart
rm -rf .wwebjs_auth/
npm start
```

### **Issue: WhatsApp Messages Not Sending from Dashboard**
**Check:**
1. Is chatbot running? (`npm start`)
2. Is WhatsApp connected? (Check terminal for "✅ WhatsApp client is ready!")
3. Check chatbot terminal for errors

**Solution:**
```bash
# Restart chatbot
# Ctrl+C to stop
npm start
```

### **Issue: Booking Flow Not Working**
**Common Mistakes:**
- ❌ Typing class names instead of numbers
- ❌ Wrong name format (use: "Parent, Child")
- ❌ Selecting invalid numbers

**Correct Format:**
- Location: `1` or `2`
- Class: `1` to `8`
- Day: `1` to `7`
- Time: `1` to `n`
- Names: `John Tan, Emma Tan`

---

## 📁 File Structure

```
powerkids-rewrite/
├── index.js                          # Main chatbot (UPDATED)
├── dashboard/
│   ├── server.js                     # Dashboard backend (UPDATED)
│   └── public/index.html             # Dashboard frontend (UPDATED)
├── utils/
│   ├── class-schedules-full.js       # NEW: Complete schedules
│   ├── booking-flow.js               # NEW: Booking flow handler
│   ├── conversation-state.js         # Existing
│   └── rag-engine.js                 # Existing
├── config/
│   └── database-schema-sqljs.js      # Existing
├── documents/                         # RAG knowledge base
├── .env                               # Your API keys
├── package.json                       # Dependencies
├── OPTION-A-UPDATE-NOTES.md          # Detailed update notes
└── README.md                          # Original README
```

---

## 🎯 Key Changes Summary

### **1. Bug Fixes (index.js)**
- `extractAge()` - Fixed time vs age detection
- `getClassRecommendation()` - Added age limits

### **2. WhatsApp Integration**
- `index.js` - Added `sendWhatsAppMessage()` function
- `dashboard/server.js` - Added `/api/send-message` endpoint
- `dashboard/public/index.html` - Updated `submitResponse()`

### **3. Booking Flow**
- `utils/class-schedules-full.js` - Complete schedule data
- `utils/booking-flow.js` - 6-step booking handler
- `index.js` - Integrated new booking flow

---

## 📞 Next Steps

1. **Test all features** using the testing guide above
2. **Review dashboard** to see conversations and bookings
3. **Prepare for BCG presentation** with demo scenarios
4. **Deploy to production** when ready

---

## 🎉 You're Ready!

The system is now fully functional with:
- ✅ Fixed bugs
- ✅ WhatsApp response capability
- ✅ Improved booking flow
- ✅ Schedule validation
- ✅ Production-ready

**Need help?** Check the detailed `OPTION-A-UPDATE-NOTES.md` file.

**Happy testing! 🚀**
