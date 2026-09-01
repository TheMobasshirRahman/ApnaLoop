# SECURITY & PRIVACY POLICY — APNALOOP

Security and user privacy are foundational pillars of ApnaLoop.

---

## 1. Zero Trust Client Input Principle

All data sent from the client (prices, bid amounts, user IDs, coordinates, listing statuses) is considered **untrusted**:
- Critical financial and auction bid validations execute strictly server-side using PostgreSQL Stored Procedures (`place_bid_atomic`) with row-level locks (`FOR UPDATE`).
- Form data is strictly parsed with **Zod** schemas.

---

## 2. Hyperlocal Geolocation Privacy

- **No Exact Coordinate Leakage**: The database stores approximate coordinates with a randomized 300–500m jitter applied upon creation.
- Public API responses return relative distance (e.g. `2.4 km away`) and neighborhood names (e.g. `Knowledge Park III`) rather than street addresses or precise lat/long coordinates.

---

## 3. Row Level Security (RLS) Matrix

- Every PostgreSQL table has Row Level Security enabled.
- Private 1-to-1 chats and messages are viewable and writable **only** by authenticated conversation participants.
- Bids are immutable; bid records can only be created via the atomic stored procedure.
- Listings can only be modified or deleted by the verified `seller_id`.

---

## 4. Secret & Key Isolation

- Secret keys (Supabase Service Role, AI API Keys, Payment Gateway Secrets) are strictly isolated to server-side environments (`.env.local` / Vercel Secrets).
- Only `NEXT_PUBLIC_` environment variables are accessible in the browser bundle.
- `.env.local` and `.env` are strictly excluded in `.gitignore`.
