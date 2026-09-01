# PROJECT SPECIFICATION — APNALOOP

**Tagline**: *Buy. Sell. Exchange. Auction. Locally.*  
**Mission**: Democratize hyperlocal circular commerce by making neighborhood exchange, auction, trade, and buying effortless, trustworthy, and multilingual.

---

## 1. Executive Summary & Problem Statement

Most existing online marketplaces (OLX, Facebook Marketplace, Quikr) suffer from key hyperlocal flaws:
1. **Lack of Hyperlocal Trust & Privacy**: Sellers either have to expose their exact address or navigate spammy leads from 50 km away with high shipping friction.
2. **One-Dimensional Commerce (Sell-Only)**: Most platforms only support direct cash sales, ignoring bartering/exchanging, dynamic local auctions, and demand-driven buying ("I Need" requests).
3. **Language Barriers**: Platforms in India are often English-heavy, neglecting regional language speakers in tier-1/tier-2/tier-3 hubs.
4. **Scam Risk & Identity Opacity**: Disconnected chat systems and zero reputation continuity create high scam risk.

**ApnaLoop** solves this through a dedicated **Hyperlocal Circular Commerce Engine** targeting the Greater Noida / Noida student & resident corridor initially, with a scalable multi-city, multi-lingual architecture.

---

## 2. Target Market & Launch Geography

### Initial Launch Zone: **Greater Noida & Noida, India**
- **Primary Audience**:
  - College & university students (Galgotias, Sharda, Bennett, Amity, Gautam Buddha University, etc.)
  - Young professionals living in PG accommodations, hostels, and shared flats.
  - Local residents looking to declutter appliances, furniture, books, and electronics.
  - Small local businesses and hobbyists.
- **Expansion Roadmap**: Delhi NCR $\to$ Tier-1 student/IT hubs (Bengaluru, Pune, Hyderabad) $\to$ Pan-India multi-state localized nodes.

---

## 3. Core Differentiators & Feature Modules

### A. Hyperlocal Discovery with Privacy-Preserving Geolocation
- Listings show relative distance (e.g., *"1.2 km away in Knowledge Park III"* or *"3.5 km away in Sector 62"*).
- Exact coordinates / home addresses are **never** revealed publicly.
- Distance filter toggles: `< 1 km`, `< 3 km`, `< 5 km`, `< 10 km`, `< 25 km`.

### B. Quad-Commerce Modes
1. **Direct Buy / Sell**: Standard fixed price or negotiable listings.
2. **Barter / Exchange (I HAVE $\leftrightarrow$ I WANT)**:
   - Sellers state what they have and what specific or category items they are willing to trade for.
   - Structured exchange proposal workflows (Accept, Reject, Counter-offer).
3. **Local Live Auctions**:
   - Time-bounded dynamic bidding (e.g., 30-min blitz auctions or 24-hr listings).
   - Real-time bid increments, anti-sniping protection, immutable audit log, and atomic server-side bid validation.
4. **"I Need" Demand Board (Reverse Marketplace)**:
   - Buyers post requests (e.g., *"Looking for a wooden study table under ₹1,500 within 3 km"*).
   - Local sellers can respond directly with matching offers or existing listings.

### C. First-Class Localization (i18n)
- **Launch Languages**: English (`en`) and Hindi (`hi`).
- **Designed for Scale**: Ready for Bengali, Tamil, Telugu, Marathi, Gujarati, Punjabi, Kannada, and Malayalam without code refactoring.
- Centralized dictionary-based i18n architecture with zero hardcoded UI strings.

### D. Hyperlocal Trust & Verification Engine
- Transaction-gated peer ratings & reviews (1–5 stars + badges).
- Built-in private 1-to-1 messaging with listing context, media sharing, and instant blocking/reporting.
- Badges: *"Verified College Student"*, *"Top Exchanger"*, *"Fast Responder"*, *"Neighborhood Star"*.

---

## 4. Feature Prioritization (MoSCoW / MVP Priority)

| Priority | Modules & Features | MVP Status |
|---|---|---|
| **P0 (Must Have)** | Supabase Auth (Email/Pass & OAuth), Profile Management with Privacy Controls, Multi-Category Listings with Images, Hyperlocal Distance Calculation, Quad-Commerce Types (Sell, Exchange, Auction, Need), Real-time Bidding Engine, Structured Exchange Proposals, Need Board & Responses, Real-time 1-on-1 Chat with Listing Preview, Rating & Review System, Reporting & Moderation foundation, English/Hindi i18n switcher | **Included in MVP** |
| **P1 (Should Have)** | Saved/Favorite Listings, In-app Notification System, Advanced Multi-facet Search & Sorting, Basic Admin Moderation Dashboard, Seller Verification Badges, Offer Negotiation in Chat | **Included in MVP** |
| **P2 (Could Have - Phase 2)** | AI Listing Assistant (Image-to-listing autofill), AI Natural Language Search Parser, AI Barter Matching (HAS $\leftrightarrow$ WANTS graph matching), In-app Razorpay escrow payments, Push Notifications (FCM/Web Push) | **Phase 2** |
| **P3 (Won't Have yet - Phase 3)** | Native Mobile Apps (React Native/Flutter), Multi-country/Currency support, Third-party Hyperlocal Delivery Integration (Dunzo/Porter/Borzo), Live Video Selling Streams | **Phase 3** |

---

## 5. User Personas & Core Workflows

### Persona 1: Aryan (College Student in Hostel)
- **Goal**: Wants to sell his semester textbooks and exchange his extra gaming mouse for a mechanical keyboard.
- **Flow**:
  1. Opens ApnaLoop $\to$ switches language to Hindi/English $\to$ signs up with college email.
  2. Creates a Sell listing for textbooks with radius set to 2 km.
  3. Creates an Exchange listing: HAS "Logitech G304" $\leftrightarrow$ WANTS "Mechanical Keyboard (Blue/Red switches)".
  4. Another student in the adjacent hostel sees the exchange and sends an Exchange Proposal.
  5. Aryan accepts, chats inside ApnaLoop to pick a safe campus meetup spot, and completes the swap.

### Persona 2: Priya (Young Professional moving into a PG)
- **Goal**: Needs a study table and chair quickly under ₹2,500 without paying ₹1,000 for city-wide shipping.
- **Flow**:
  1. Posts an "I Need" request: *"Study desk + chair, budget ₹2,500, max 3 km from Sector 62"*.
  2. Two local residents with spare furniture get notified on their Need feed and respond with their listings.
  3. Priya negotiates via chat and buys from the neighbor 800 meters away.

### Persona 3: Vikram (Local Gadget Enthusiast)
- **Goal**: Wants to auction a vintage camera starting at ₹500 within 2 hours.
- **Flow**:
  1. Creates an Auction listing: Starting bid ₹500, minimum increment ₹50, duration 2 hours.
  2. Bidders in Noida place real-time bids.
  3. Auction closes atomically via server cron/trigger; winner is determined and chat opens automatically.

---

## 6. Success Metrics & Key Performance Indicators (KPIs)

- **North Star Metric**: **Successful Local Transactions per Week** (Completed trades, sales, auctions, need-fulfillments).
- **Secondary KPIs**:
  - 7-day user retention rate in the launch cluster.
  - Median time from "Need Posted" to "First Offer Received" (< 3 hours).
  - Exchange conversion rate (% of barter requests completed).
  - Median distance between transaction parties (< 4.5 km).
  - Report / dispute rate (< 1.5% of total interactions).
