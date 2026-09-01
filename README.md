# ApnaLoop — Buy. Sell. Exchange. Auction. Locally.

**ApnaLoop** is a production-grade hyperlocal community circular marketplace designed for high trust, rapid local discovery, and quad-commerce modes (Direct Buy/Sell, Barter/Exchange, Live Blitz Auctions, and "I Need" Demand Boards).

---

## 🌟 Core Differentiators

1. **Hyperlocal Distance Discovery with Privacy Protection**:
   - Items display relative distance (e.g. "1.2 km away") using the Haversine formula and randomized 300–500m coordinate jitter.
   - Exact seller home addresses and coordinates are never exposed publicly.
2. **Quad-Commerce Modes**:
   - **Direct Buy / Sell**: Fixed price or negotiable neighbor sales.
   - **Barter / Exchange**: Structured *HAS $\leftrightarrow$ WANTS* trade workflows.
   - **Live Blitz Auctions**: Time-bounded dynamic bidding with atomic server-side validation and anti-sniping.
   - **"I Need" Demand Board**: Reverse marketplace where buyers post requests and local sellers respond with offers.
3. **Local Language First (i18n)**:
   - Full bilingual support at launch: **English** and **Hindi (हिन्दी)**.
   - Extensible dictionary architecture ready for Bengali, Tamil, Telugu, Marathi, and more.
4. **Trust & Verification**:
   - Gated peer reviews, student/resident verification badges, and built-in moderation reporting.

---

## 🚀 Quick Start & Local Setup

### Prerequisites
- Node.js 18.x or 20.x+
- npm or pnpm

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/TheMobasshirRahman/ApnaLoop.git
cd ApnaLoop
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```
*(Note: ApnaLoop includes a seamless mock/demo engine so the full UI, bidding, exchanges, need board, and chats work instantly even before external keys are configured!)*

### 3. Run Local Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🏗️ Tech Stack

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript 5, Tailwind CSS, Lucide Icons.
- **Backend & Database**: Supabase (PostgreSQL 15+), Row Level Security (RLS), Atomic Stored Procedures (PL/pgSQL), Supabase Auth, Storage, and Realtime WebSockets.
- **Validation**: Zod schema validation.
- **Deployment**: Vercel.

---

## 📁 Project Structure

```text
ApnaLoop/
├── src/
│   ├── app/                    # Next.js App Router routes & pages
│   ├── components/             # Reusable UI component library
│   │   ├── common/             # Button, Badge, Modal, Input, PriceDisplay
│   │   ├── layout/             # Navbar, Footer, MobileBottomNav, LocationModal
│   │   ├── listings/           # ListingCard, ImageGallery, ListingFilters
│   │   ├── auctions/           # AuctionCard, LiveBiddingSection
│   │   ├── exchange/           # ExchangeCard, SwapProposalModal
│   │   ├── needs/              # NeedCard, NeedResponseModal
│   │   └── chat/               # ChatWindow, message streams
│   ├── services/               # Modular business logic services
│   ├── lib/                    # Supabase client, i18n dictionaries, geo math, mock data
│   ├── types/                  # TypeScript domain models
│   └── utils/                  # Currency, date, and validation helpers
├── supabase/
│   └── migrations/             # Full PostgreSQL migrations & RLS policies
├── ARCHITECTURE.md             # System architecture blueprint
├── DATABASE_SCHEMA.md          # PostgreSQL DDL & RLS matrix
├── PROJECT_SPEC.md             # Product specifications
└── SECURITY.md                 # Security & privacy model
```
