# Power Kids Gym WhatsApp Chatbot - FINAL VERSION

**All Features Included + iClassPro Integration**

## ✅ What's Included

### Chatbot Features
1. ✅ **8-Option Main Menu**
   - General Enquiries
   - Class Options by Age Group
   - Skill Level
   - Class Booking
   - Change/Cancel Booking (with iClassPro app reference)
   - Billing & Pricing
   - Locations & Contact
   - Talk to a Human

2. ✅ **Smart Age-Based Recommendations**
   - Shows multiple classes for overlapping age ranges
   - Example: 6yo gets both POWER GYMNASTICS and SUPER POWER GYMNASTICS
   - Detailed class descriptions and skills

3. ✅ **Negative Sentiment Handling**
   - Auto-detects negative messages ("disappointed", "angry", etc.)
   - Sends apologetic response immediately
   - Auto-escalates to dashboard
   - Keywords: disappointed, frustrated, upset, terrible, worst, etc.

4. ✅ **Booking Changes/Cancellations**
   - Refers customers to iClassPro app
   - Provides download links (iOS & Android)
   - Includes direct contact numbers

5. ✅ **Complete Class Information**
   - Pricing for all packages
   - Full schedules (UE Square & Dairy Farm)
   - Trial class booking flow

### Dashboard Features
- 📊 Overview tab with key metrics
- 💬 Conversations tab with filters
- ⚠️ Escalated tab showing negative sentiment messages
- 📅 Bookings tab
- 📈 Analytics tab

---

## 🚀 Installation

### Prerequisites
- **Node.js v20 LTS** (NOT v24) - Download from https://nodejs.org

### Step 1: Extract Package
Extract to `D:\powerkids-final\`

### Step 2: Install Dependencies
```powershell
cd D:\powerkids-final
npm install
```

**Note:** If you get C++20 errors with Node.js v24, downgrade to Node.js v20 LTS.

### Step 3: Start Chatbot
```powershell
npm start
```
- Scan QR code when it appears
- Wait for "✅ WhatsApp client is ready!"

### Step 4: Start Dashboard (New Terminal)
```powershell
cd D:\powerkids-final
npm run dashboard
```
- Open http://localhost:3001 in browser

---

## ✅ Testing Guide

### Test 1: Main Menu (8 Options)
```
You: hi
Bot: [Shows 8 options]
✅ VERIFY: See options 1-8 including "Change/Cancel Booking"
```

### Test 2: Smart Age Recommendations
```
You: 2
Bot: [Class Options by Age Group]
You: i have a 6 yo
Bot: [Shows 2 classes]
     1. POWER GYMNASTICS (4.5-6 years)
     2. SUPER POWER GYMNASTICS (5.5-10 years)
✅ VERIFY: Shows BOTH classes with descriptions
```

### Test 3: Negative Sentiment + Escalation
```
You: I am disappointed with trainer
Bot: [Apologetic response]
     "I'm truly sorry to hear about this issue..."
✅ VERIFY: Bot sends sympathetic message
```

Then check dashboard:
1. Go to http://localhost:3001
2. Click "Escalated" tab
3. ✅ VERIFY: Message appears with "negative" sentiment tag

### Test 4: Booking Change (iClassPro Reference)
```
You: 5
Bot: [Change/Cancel Booking menu]
You: 1
Bot: [Asks what you want to change]
You: I want to cancel my class
Bot: [iClassPro app message]
     "For booking changes and cancellations, please download and use the iClassPro app..."
✅ VERIFY: Message mentions iClassPro app with download links
```

### Test 5: Pricing
```
You: 6
Bot: [Billing & Pricing]
     Trial Class: $59
     4 Classes: $225
     8 Classes: $425
     12 Classes: $615
✅ VERIFY: All pricing shown
```

---

## 🐛 Troubleshooting

### "C++20 or later required" Error
- **Solution:** Downgrade to Node.js v20 LTS
- Download from: https://nodejs.org/en/download
- Choose "20.x LTS" version

### Dashboard Shows "No pending escalations"
- **Cause:** No negative messages sent yet
- **Solution:** Send test message: "I am disappointed with trainer"
- Check Escalated tab again

### QR Code Doesn't Appear
- Wait 10-15 seconds after running `npm start`
- Check if WhatsApp Web is already logged in (check `.wwebjs_auth` folder)

### Dashboard Not Loading
- Make sure chatbot is running first (`npm start`)
- Then start dashboard (`npm run dashboard`)
- Check http://localhost:3001 (not 3000)

---

## 📝 Key Changes from Previous Versions

1. ✅ **iClassPro Integration** - Booking changes now reference the app
2. ✅ **All Original Features Preserved** - 8-option menu, smart age recommendations
3. ✅ **Negative Sentiment Handling** - Apologetic responses + auto-escalation
4. ✅ **Node.js Compatibility** - Works with v20 LTS

---

## 📞 Contact Numbers in Bot

- **UE Square:** +65 9157 0864
- **Dairy Farm:** +65 9728 2817

---

## 🎉 You're All Set!

The chatbot now has:
- ✅ All 8 menu options
- ✅ Smart age-based recommendations (multiple classes for overlapping ages)
- ✅ Apologetic responses for negative sentiment
- ✅ Auto-escalation to dashboard
- ✅ iClassPro app reference for booking changes
- ✅ Complete pricing and schedule information

**Ready to use!** 🚀
