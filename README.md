# ☕ Petaarti 

**The Luxury Micro-SaaS Ecosystem for Petpooja POS**

Petaarti is a modern, layer-two Micro-SaaS platform designed to sit on top of the Petpooja POS system. It transforms the standard cafe dining experience into a premium, interactive, and AI-driven journey, while providing merchants with powerful management and auditing tools.

---

## ✨ Core Features

### 1. 🧠 AI Sommelier (Mood-to-Food Concierge)
*   **Customer Experience:** Customers simply type how they feel (e.g., *"I'm feeling adventurous and want something spicy"*). 
*   **Technology:** Powered by **Google Gemini 1.5 Flash**, the system dynamically analyzes the live, in-stock Petpooja menu and returns exactly 2 tailored dish recommendations complete with personalized reasoning.

### 2. 🛡️ Dietary Guardian
*   **Customer Experience:** Guests set their dietary restrictions and allergies via their digital profile.
*   **Technology:** The QR menu instantly filters and visually flags unsafe items (greyed out with warnings) to prevent accidental orders. When a customer adds an item, the system injects a bold **KOT Alert** directly to the kitchen.

### 3. 🛎️ Frictionless Table Calling (No-App Webhooks)
*   **Customer Experience:** Guests can scan a QR code on their table to instantly request Water, a Waiter, or the Bill—no app download required.
*   **Technology:** These events hit the FastAPI backend and instantly trigger **n8n Webhooks**, which route the request to the floor manager's smartwatch or the staff Telegram/Slack channel.

### 4. 👻 GhostCrowd Integration Audit
*   **Merchant Experience:** An influencer dashboard to vet collaboration requests.
*   **Technology:** Automatically calculates a "Ghost Score" based on Instagram follower counts vs. actual engagement rates, helping cafes stop giving free food to accounts with fake followers.

---

## 🛠️ Technology Stack

*   **Frontend:** Next.js 14 (App Router), React, Vanilla CSS Modules (Matte Black & Gold Luxury UI).
*   **Backend:** FastAPI (Python 3.12), Uvicorn.
*   **Database & Auth:** Supabase (PostgreSQL, JWT Auth).
*   **AI Engine:** Google Gemini SDK (`google.generativeai`).
*   **Automation:** n8n (Workflow automation for staff alerts).

---

## 🚀 Getting Started (Local Development)

### Prerequisites
*   Node.js (v18+)
*   Python 3.12 (Highly recommended to avoid build errors)
*   Supabase Account
*   Google Gemini API Key

### 1. Clone & Configure
Copy the `.env.example` file to `.env` in the `backend` folder, and to `.env.local` in the `frontend` folder.
Fill in your Supabase credentials and Gemini API Key.

### 2. Start the Backend (FastAPI)
```bash
cd backend
python3 -m venv venv312
source venv312/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
*API Docs available at: `http://localhost:8000/api/docs`*

### 3. Start the Frontend (Next.js)
```bash
cd frontend
npm install
npm run dev
```
*Web App available at: `http://localhost:3000`*

### 4. Setup Staff Alerts (n8n)
1. Open your n8n dashboard.
2. Click **Import from File**.
3. Select the `n8n/petaarti_table_alerts.json` file provided in this repository.
4. Update the Telegram/Slack nodes with your actual staff bot credentials.

---

## 📂 Project Structure

```text
petaarti/
├── backend/                  # FastAPI Application
│   ├── app/
│   │   ├── routers/          # API Endpoints (auth, menu, concierge, table, ghostcrowd)
│   │   ├── services/         # Business Logic (Gemini API, Supabase DB client)
│   │   └── models/           # Pydantic Schemas
│   ├── requirements.txt
│   └── .env                  # Backend secrets (Supabase, Gemini)
├── frontend/                 # Next.js Application
│   ├── src/
│   │   ├── app/              # Next.js App Router (Dashboard, Menu, Table views)
│   │   └── lib/              # API Client (api.ts) & Utilities
│   └── .env.local            # Frontend secrets (API URL, Supabase Anon Key)
├── n8n/                      # Exported Workflow configurations
└── supabase/
    └── migrations/           # SQL Database schema definitions
```

---

*Designed for the modern hospitality industry.*
