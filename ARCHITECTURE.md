# SYSTEM ARCHITECTURE — APNALOOP

**Hyperlocal Circular Commerce Platform**

---

## 1. System Overview

ApnaLoop is built on a modern, decoupled, cloud-native architecture optimized for speed, real-time interactivity, low network overhead on mobile devices, and strict data security.

```mermaid
graph TD
    subgraph Client Layer [Client - Web & Mobile Browser]
        UI[Next.js App Router UI]
        I18N[i18n Localization Engine (EN / HI)]
        RealtimeSub[Supabase Realtime Subscriptions]
        GeoClient[Browser Geolocation API (Obfuscated)]
    end

    subgraph Edge & API Gateway [Vercel Edge / Serverless]
        Middleware[Next.js Middleware (Auth & Session)]
        ServerActions[Server Actions & Secure API Endpoints]
        RateLimiter[Rate Limiter & Input Sanitization (Zod)]
    end

    subgraph Backend as a Service [Supabase Cloud]
        Auth[Supabase Auth (JWT, Session Mgmt)]
        PG[(PostgreSQL Database + PostGIS/Spatial Functions)]
        RLS[Row-Level Security Policies]
        RPC[Atomic RPC Stored Procedures (Bids, Swaps)]
        Storage[Supabase Storage (CDN Cached Images)]
        RealtimeSvc[Supabase Realtime Engine (WebSockets / Broadcast)]
    end

    subgraph External & Future Integrations
        AI[Modular AI API (Gemini/LLM) - Phase 2]
        Maps[Mapbox / Google Maps API]
        FCM[Firebase Cloud Messaging - Push]
        Razorpay[Razorpay Payments / Escrow - Phase 2]
    end

    UI --> Middleware
    Middleware --> ServerActions
    ServerActions --> RateLimiter
    RateLimiter --> Auth
    RateLimiter --> PG
    RateLimiter --> Storage
    ServerActions --> AI
    RealtimeSub <--> RealtimeSvc
    RealtimeSvc <--> PG
    PG --- RLS
    PG --- RPC
```

---

## 2. Technology Stack

| Layer | Technology | Rationale & Selection Criteria |
|---|---|---|
| **Framework** | **Next.js (App Router)** | High-performance React framework with server-side rendering (SSR), static generation for categories/SEO, and streaming UI. |
| **Language** | **TypeScript 5.x** | Strict end-to-end type safety, preventing runtime errors in complex auction and exchange business logic. |
| **Styling & Design System** | **Tailwind CSS + Lucide Icons** | Ultra-responsive, mobile-first design, dark-mode ready, zero runtime CSS overhead, accessible color contrasts. |
| **Database & Auth** | **Supabase (PostgreSQL 15+)** | Managed PostgreSQL with native Row-Level Security (RLS), atomic stored procedures (PL/pgSQL), full-text search, and PostGIS distance queries. |
| **Realtime Sync** | **Supabase Realtime** | WebSocket channels for live auction bidding ticks, 1-to-1 chat messaging, and instant notification badges. |
| **Media Storage** | **Supabase Storage** | S3-compatible asset storage with public CDN caching, upload size/MIME validation, and secure bucket policies. |
| **Validation** | **Zod** | Declarative runtime schema validation on both client forms and server endpoints. |
| **State Management** | **React Context & Custom Hooks** | Lightweight, native state management for auth state, active location filter, active language, and real-time event feeds without heavy external state bloat. |

---

## 3. Directory Structure

```text
ApnaLoop/
├── .env.example                # Sample environment variables
├── .eslintrc.json              # Linting configurations
├── .gitignore                  # Git ignore rules
├── ARCHITECTURE.md             # System architecture blueprint
├── DATABASE_SCHEMA.md          # Complete PostgreSQL schema & RLS
├── PROJECT_SPEC.md             # Product specs & user stories
├── README.md                   # Setup guide and documentation
├── next.config.mjs             # Next.js configuration
├── package.json                # Project dependencies and scripts
├── postcss.config.mjs          # PostCSS configuration
├── tailwind.config.ts          # Tailwind CSS theme and design tokens
├── tsconfig.json               # TypeScript compiler configuration
├── docs/                       # Architectural Decision Records (ADRs)
├── public/                     # Static assets (logos, icons, placeholders)
│   ├── locales/                # i18n dictionary files (en.json, hi.json)
│   └── images/
├── supabase/                   # Supabase database configuration & migrations
│   ├── migrations/             # Timestamped SQL migration files
│   │   ├── 001_initial_schema.sql
│   │   ├── 002_rls_policies.sql
│   │   ├── 003_rpc_functions.sql
│   │   └── 004_seed_data.sql
│   └── config.toml
└── src/
    ├── app/                    # Next.js App Router routes
    │   ├── (auth)/             # Route group: login, signup, forgot-password
    │   │   ├── login/
    │   │   └── signup/
    │   ├── (dashboard)/        # Protected user routes
    │   │   ├── profile/
    │   │   ├── my-listings/
    │   │   ├── my-auctions/
    │   │   ├── my-orders/
    │   │   ├── favorites/
    │   │   ├── notifications/
    │   │   └── settings/
    │   ├── (marketplace)/      # Marketplace browsing & detail routes
    │   │   ├── listings/
    │   │   │   ├── [id]/
    │   │   │   ├── create/
    │   │   │   └── edit/[id]/
    │   │   ├── auctions/
    │   │   │   ├── [id]/
    │   │   │   └── create/
    │   │   ├── exchange/
    │   │   │   └── [id]/
    │   │   ├── needs/
    │   │   │   ├── [id]/
    │   │   │   └── create/
    │   │   ├── search/
    │   │   └── category/[slug]/
    │   ├── chat/               # Realtime 1-on-1 conversations
    │   │   ├── page.tsx
    │   │   └── [conversationId]/
    │   ├── admin/              # Moderation & report review portal
    │   ├── api/                # API routes (webhooks, health, AI stubs)
    │   ├── layout.tsx          # Root layout with Providers (Auth, i18n, Theme)
    │   ├── page.tsx            # High-conversion Hyperlocal Home Landing
    │   └── not-found.tsx
    ├── components/             # Reusable UI component library
    │   ├── common/             # Button, Input, Modal, Badge, Dropdown, Avatar
    │   ├── layout/             # Navbar, Footer, MobileBottomNav, LocationPicker, LanguageSwitcher
    │   ├── listings/           # ListingCard, ImageGallery, ListingFilters, PriceDisplay
    │   ├── auctions/           # AuctionCard, LiveBidCounter, BidHistoryModal
    │   ├── exchange/           # ExchangeCard, SwapProposalModal, MatchBadge
    │   ├── needs/              # NeedCard, NeedResponseForm
    │   ├── chat/               # ChatBox, ChatBubble, ConversationList
    │   └── reviews/            # RatingStars, ReviewCard, ReviewFormModal
    ├── hooks/                  # Custom React hooks
    │   ├── useAuth.ts          # Auth state & session lifecycle
    │   ├── useRealtimeBids.ts  # Real-time WebSocket auction bid subscriber
    │   ├── useRealtimeChat.ts  # Real-time WebSocket message listener
    │   ├── useGeolocation.ts   # Device geolocation with fallback
    │   ├── useLanguage.ts      # i18n dictionary translator
    │   └── useNotifications.ts # Real-time notification badge updater
    ├── lib/                    # Supabase client, utilities, and constants
    │   ├── supabase/
    │   │   ├── client.ts       # Browser client for client components
    │   │   ├── server.ts       # Server client for Server Actions & Route Handlers
    │   │   └── middleware.ts   # Session refreshing middleware
    │   ├── i18n/
    │   │   ├── dictionaries.ts # English & Hindi dictionary loader
    │   │   └── context.tsx     # Language context provider
    │   ├── geo.ts              # Haversine distance & coordinate obfuscation
    │   └── constants.ts        # Categories, cities, listing status enums
    ├── services/               # Modular business logic services
    │   ├── listings.service.ts # CRUD for listings & image uploads
    │   ├── auctions.service.ts # Bid placement & auction status checks
    │   ├── exchange.service.ts # Exchange proposal lifecycle
    │   ├── needs.service.ts    # Need board operations
    │   ├── chat.service.ts     # Conversation & message delivery
    │   ├── reviews.service.ts  # Rating & review verification
    │   └── reports.service.ts  # Moderation reporting
    ├── types/                  # Global TypeScript interfaces & database models
    │   ├── database.types.ts   # Auto-generated / synced Supabase types
    │   ├── marketplace.ts      # Listing, Auction, Exchange, Need interfaces
    │   ├── user.ts             # Profile, Rating, Badge interfaces
    │   └── chat.ts             # Conversation & Message interfaces
    └── utils/                  # Formatting helpers
        ├── currency.ts         # ₹ INR currency formatter
        ├── date.ts             # Relative time formatter ("2 hours ago")
        └── validation.ts       # Zod schemas for all forms
```

---

## 4. Key Subsystem Architectures

### A. Hyperlocal Privacy & Geolocation Subsystem
- **Distance Calculation**: Calculated server-side or client-side using the Haversine formula:
  $$d = 2r \arcsin\left(\sqrt{\sin^2\left(\frac{\Delta \phi}{2}\right) + \cos(\phi_1)\cos(\phi_2)\sin^2\left(\frac{\Delta \lambda}{2}\right)}\right)$$
- **Privacy Preservation**: Users configure their approximate neighborhood (e.g., "Knowledge Park III, Greater Noida" or a 500m radius randomized center). Stored coordinates have a 300–500m jitter applied so no exact home latitude/longitude is ever exposed in API payloads.

### B. Atomic Auction & Concurrency Control Subsystem
- **Problem**: In high-velocity auctions, multiple clients bidding simultaneously can cause race conditions or accept bids lower than the latest price.
- **Solution**: Bids are executed strictly through a PostgreSQL Stored Procedure (`place_bid_atomic`):
  1. Acquires a row-level `FOR UPDATE` lock on the `auctions` record.
  2. Asserts `now() BETWEEN start_time AND end_time` and `status = 'ACTIVE'`.
  3. Validates `bid_amount >= current_price + min_increment`.
  4. Validates `bidder_id != seller_id`.
  5. Inserts an immutable row into `bids`.
  6. Updates `auctions.current_price` and `auctions.current_bidder_id`.
  7. Broadcasts the updated auction state via Supabase Realtime to all connected bidders in $<50$ms.

### C. Barter / Exchange Engine
- Users create `EXCHANGE` listings with two structured metadata fields:
  - `has_description`: What they are offering (e.g., "Logitech G304 Wireless Mouse").
  - `wants_description`: What they want in return (e.g., "60% Mechanical Keyboard").
- Other users initiate an `exchange_request`, optionally linking one of their existing listings or a custom offer.
- Request lifecycle: `PENDING` $\to$ (`ACCEPTED` | `REJECTED` | `CANCELLED`) $\to$ `COMPLETED`.
- Built-in two-sided confirmation before marking transactions complete for reviews.

### D. Realtime 1-on-1 Messaging Subsystem
- Direct message threads bound to listing context (`listing_id`).
- Supabase Realtime channel per `conversation_id`.
- Unread message counters, read receipts, and instantaneous optimistic UI rendering.
- Built-in instant user block & report hooks.

### E. Localization (i18n) Engine
- Client-side and server-side synchronized dictionary translation with zero external third-party bloat.
- Persistent language cookie / local storage (`apnaloop_lang`: `en` | `hi`).
- Comprehensive translation dictionary covering every button, badge, modal, placeholder, and error message.

---

## 5. Security & Protection Model

1. **Supabase Row Level Security (RLS)**: Enforced on all tables. Public read for active listings, strict ownership checks for mutations, private access for chats and notifications.
2. **Server-Side Validation**: All forms validated with Zod before database submission.
3. **Storage Security**: File type restrictions (JPEG, PNG, WebP only), max file size limits (5MB), and UUID-prefixed file paths preventing overwrites.
4. **Environment Isolation**: Service keys strictly stored in server environments; only `NEXT_PUBLIC_` anon keys exposed to the client.
