# petaarti

> **AI-Powered Cafe Intelligence** — Layer-two Micro-SaaS for Petpooja POS

A suite of AI-driven tools that sit on top of existing Petpooja POS deployments, providing local cafe owners with automated upselling, dietary protection, influencer vetting, and hyper-personalized customer experiences.

## 🏗️ Architecture

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | Next.js 14 (App Router) | Merchant Dashboard + Customer QR Web App |
| **Backend** | FastAPI (Python) | Core logic, API integrations, AI processing |
| **Database** | Supabase (PostgreSQL) | Customers, menus, orders, influencer data |
| **Workflows** | n8n | Event routing, notifications, webhooks |

## 🧩 Core Modules

1. **Auto-Dietary Guardian** — Persistent allergy profiles, smart menu filtering, KOT injection
2. **AI Mood-to-Food Concierge** — Natural language → 2 dish recommendations
3. **Dynamic Context Menus** — Weather + time + inventory-aware promotions
4. **GhostCrowd** — Influencer vetting with engagement auditing
5. **No-App Table Calling** — QR-based waiter/water/bill requests

## 🚀 Quick Start

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Environment
```bash
cp .env.example .env
# Fill in your Supabase, LLM, and Weather API keys
```

## 📁 Project Structure

```
petaarti/
├── frontend/          # Next.js 14 (App Router)
├── backend/           # FastAPI
│   ├── app/
│   │   ├── models/    # Pydantic schemas
│   │   ├── routers/   # API endpoints
│   │   ├── services/  # Business logic
│   │   └── utils/     # Security, helpers
│   └── requirements.txt
├── supabase/          # Database migrations
│   └── migrations/
├── n8n/               # Workflow configs
└── .env.example
```

## 🔑 Integration Model

**Bring Your Own Key (BYOK)** — Merchants connect their existing Petpooja API credentials. petaarti never replaces the core billing system.

## 📄 License

Proprietary — All rights reserved.
