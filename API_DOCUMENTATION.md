# API & SERVICE DOCUMENTATION — APNALOOP

---

## 1. Listings Service (`src/services/listings.service.ts`)

- `getListings(filters?: ListingFilterOptions): Promise<Listing[]>`:
  - Fetches and filters listings by category, search query, listing type (SELL, EXCHANGE, AUCTION), distance radius, and sort criteria.
- `getListingById(id: string, userCoords?: Coordinates): Promise<Listing | null>`:
  - Retrieves a single listing with attached images, seller profile, and distance calculations.
- `createListing(data: Partial<Listing>): Promise<Listing>`:
  - Creates a new listing with image association, category classification, and auction duration parameters.

---

## 2. Auctions Service (`src/services/auctions.service.ts`)

- `getLiveAuctions(): Promise<Listing[]>`:
  - Returns active auctions with live countdown timers and current highest bids.
- `placeBid(auctionId: string, amount: number, bidderId?: string): Promise<{ success: boolean; newPrice?: number; bid?: Bid; error?: string }>`:
  - Validates minimum increment, anti-sniping rules, self-bidding restrictions, and places an atomic bid.

---

## 3. Exchange Service (`src/services/exchange.service.ts`)

- `getExchangeListings(): Promise<Listing[]>`:
  - Retrieves listings available for item barter/swap.
- `submitProposal(params: { listingId: string; offeredItemDescription: string }): Promise<ExchangeRequest>`:
  - Dispatches a structured barter offer to the listing owner.

---

## 4. Needs Service (`src/services/needs.service.ts`)

- `getNeeds(coords?: Coordinates, radiusKm?: number): Promise<Need[]>`:
  - Retrieves open buyer requests within a target radius.
- `createNeed(data: CreateNeedInput): Promise<Need>`:
  - Posts a new demand-driven request.
- `respondToNeed(params: { needId: string; message: string; offerPrice?: number }): Promise<NeedResponse>`:
  - Allows local sellers to offer matching products to requesters.

---

## 5. Chat Service (`src/services/chat.service.ts`)

- `getConversations(userId?: string): Promise<Conversation[]>`:
  - Fetches conversation threads for the active user.
- `getOrCreateConversation(listingId: string, p1: string, p2: string): Promise<Conversation>`:
  - Initializes or opens an existing conversation linked to a specific listing.
- `sendMessage(conversationId: string, senderId: string, text: string): Promise<Message>`:
  - Sends a direct message with timestamp and optimistic delivery.
