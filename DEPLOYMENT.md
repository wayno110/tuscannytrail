# Tuscany Trail WhatsApp Chatbot Deployment Guide

This guide provides instructions for setting up and deploying the Tuscany Trail WhatsApp Chatbot, which handles participant registration and RAG-powered FAQ.

## 1. Prerequisites

*   **Node.js (v18+):** Required to run the chatbot and dashboard server.
*   **Git:** For cloning and managing the repository.
*   **Meta Developer Account & WhatsApp Business API Access:**
    *   A verified **Meta Business Account**.
    *   A **WhatsApp Business Account** (WABA).
    *   A **Phone Number** registered with the WABA (the number +6581531815 will need to be linked here).
    *   A **Permanent Access Token** and **Phone Number ID** from the Meta App.

## 2. Setup

### Step 2.1: Clone the Repository

```bash
git clone git@github.com:wayno110/tuscannytrail.git
cd tuscannytrail
```

### Step 2.2: Install Dependencies

```bash
npm install
```

### Step 2.3: Configure Environment Variables

Create a file named `.env` in the root directory (`tuscannytrail/`) and fill it with your credentials.

| Variable | Description | Example Value |
| :--- | :--- | :--- |
| `WHATSAPP_TOKEN` | Your temporary or permanent Meta Access Token. | `EAA...` |
| `WHATSAPP_PHONE_NUMBER_ID` | The ID of your registered WhatsApp phone number. | `100...` |
| `OPENAI_API_KEY` | Your OpenAI API key for the RAG engine. | `sk-...` |
| `RAG_MODEL` | The model to use for RAG (e.g., gpt-4.1-mini). | `gpt-4.1-mini` |
| `DASHBOARD_PORT` | Port for the Admin Dashboard. | `3001` |

### Step 2.4: Prepare FAQ Content

The RAG engine will use the content in the `data/rag_documents/` folder.

1.  Place your FAQ documents (Markdown, TXT) into `data/rag_documents/`.
2.  The initial file `faq_content.md` contains the scraped content from the Tuscany Trail website.

## 3. Running the Application

### Step 3.1: Start the Chatbot

The chatbot uses `whatsapp-web.js` and requires a QR code scan for initial login.

```bash
node index.js
```

1.  The console will display a QR code.
2.  Scan this QR code with your WhatsApp Business phone (Settings > Linked Devices > Link a Device).
3.  Once connected, the chatbot is live and ready to receive messages.

### Step 3.2: Start the Admin Dashboard

The dashboard runs separately and allows you to monitor conversations and registrations.

```bash
node dashboard/server.js
```

The dashboard will be accessible at `http://localhost:3001` (or the port you specified).

## 4. Prototype Demonstration

To show your team a working prototype:

1.  **Run both the chatbot and the dashboard.**
2.  **Expose the Dashboard:** Use a tool like `ngrok` to create a public URL for the dashboard (e.g., `ngrok http 3001`).
3.  **Test the Chatbot:** Have your team message the linked WhatsApp number (+6581531815).
4.  **Demonstrate Features:**
    *   **Registration Flow:** Show how the chatbot collects `name`, `email`, `bike_type`, etc.
    *   **FAQ (RAG):** Ask a question not explicitly in the menu (e.g., "Do I need a medical certificate?").
    *   **Dashboard:** Show the live updates in the "Registrations" and "Escalated" tabs.

## 5. Next Steps (Post-Prototype)

1.  **Migrate to Official API:** Replace `whatsapp-web.js` with the official Meta Cloud API for production stability.
2.  **Webhooks:** Configure Meta webhooks to point to your deployed server for real-time message delivery.
3.  **Deployment:** Deploy the Node.js application to a cloud provider (AWS, GCP, Heroku, etc.) for 24/7 operation.
4.  **Full Italian Translation:** Review and complete the translations in `utils/lang/it.json`.
5.  **Payment Integration:** Integrate a payment gateway (e.g., Stripe, PayPal) into the registration flow.
6.  **External Registration Sync:** Implement logic to sync successful registrations with the official Tuscany Trail registration system.
