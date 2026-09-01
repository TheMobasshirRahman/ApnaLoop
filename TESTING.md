# TESTING & QA MATRIX — APNALOOP

---

## 1. Automated Verification Checks

To run static type checks, linting, and production builds:

```bash
# 1. Type check
npx tsc --noEmit

# 2. Lint check
npm run lint

# 3. Production build test
npm run build
```

---

## 2. Manual & Functional Test Suite

| Test Case | Steps | Expected Result |
|---|---|---|
| **Language Switcher** | Click `EN` / `हिन्दी` in Navbar | Whole UI updates immediately without page reloads. |
| **Radius Filtering** | Change radius pill to 1 km / 5 km / 25 km on Home or Search | Listings filter dynamically according to Haversine calculated distance. |
| **Auction Bidding** | Open Keychron keyboard auction $\to$ place bid higher than current + min increment | Price increments, new bidder is recorded in history ticker, and toast feedback displays. |
| **Self-Bidding Guard** | Try bidding on an item where `seller_id === current_user` | Blocked with message "Sellers cannot bid on their own listing". |
| **Swap Proposal** | Open Xbox controller $\to$ click Propose Swap $\to$ fill description | Modal submits and proposal is logged in user exchanges. |
| **Need Board Reply** | Open induction cooktop need $\to$ click "I Have This" $\to$ enter offer | Offer is dispatched and seller response counter increments. |
| **1-to-1 Messaging** | Click "Chat with Seller" from listing page | Conversation opens with snapshot header and optimistic message sending. |
| **Mobile Responsiveness** | Open Chrome DevTools in iPhone / Android screen width | Mobile bottom navigation displays with quick actions. |
