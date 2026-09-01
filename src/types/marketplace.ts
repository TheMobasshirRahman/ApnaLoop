// ==============================================================================
// Database & Marketplace TypeScript Definitions
// ==============================================================================

export type ListingType = 'SELL' | 'EXCHANGE' | 'AUCTION';
export type ListingStatus = 'ACTIVE' | 'SOLD' | 'EXCHANGED' | 'EXPIRED' | 'DELETED' | 'UNDER_REVIEW';
export type ItemCondition = 'NEW' | 'LIKE_NEW' | 'USED_GOOD' | 'USED_FAIR' | 'REFURBISHED';
export type AuctionStatus = 'ACTIVE' | 'ENDED' | 'CANCELLED';
export type NeedStatus = 'OPEN' | 'FULFILLED' | 'EXPIRED' | 'CANCELLED';
export type ExchangeStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED' | 'COMPLETED';
export type ReportReason = 'SCAM' | 'FAKE_PRODUCT' | 'OFFENSIVE_CONTENT' | 'SPAM' | 'PROHIBITED_ITEM' | 'SUSPICIOUS_BEHAVIOR' | 'OTHER';
export type NotificationType = 'BID_OUTBID' | 'AUCTION_ENDING_SOON' | 'AUCTION_WON' | 'EXCHANGE_OFFER' | 'NEED_RESPONSE' | 'NEW_MESSAGE' | 'REVIEW_RECEIVED' | 'SYSTEM';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  avatar_url?: string;
  bio?: string;
  phone_number?: string;
  preferred_language: 'en' | 'hi';
  city: string;
  neighborhood: string;
  latitude: number;
  longitude: number;
  rating_avg: number;
  rating_count: number;
  transaction_count: number;
  is_verified: boolean;
  is_admin?: boolean;
  role?: 'user' | 'moderator' | 'admin';
  phone_verified?: boolean;
  created_at: string;
}

export interface Category {
  id: string;
  name_en: string;
  name_hi: string;
  slug: string;
  icon_name: string;
  display_order: number;
}

export interface Subcategory {
  id: string;
  category_id: string;
  name_en: string;
  name_hi: string;
  slug: string;
}

export interface ListingImage {
  id: string;
  listing_id: string;
  image_url: string;
  is_primary: boolean;
  display_order: number;
}

export interface Listing {
  id: string;
  seller_id: string;
  title: string;
  description: string;
  category_id: string;
  subcategory_id?: string;
  listing_type: ListingType;
  price: number;
  is_negotiable: boolean;
  condition: ItemCondition;
  status: ListingStatus;
  
  // Exchange specific
  has_item_description?: string;
  wants_item_description?: string;
  
  // Location
  city: string;
  neighborhood: string;
  latitude: number;
  longitude: number;
  
  // Stats
  view_count: number;
  favorite_count: number;
  featured?: boolean;
  completed_with_user_id?: string;
  created_at: string;
  updated_at: string;

  // Joined fields
  seller?: UserProfile;
  category?: Category;
  images?: ListingImage[];
  auction?: Auction;
  is_favorited?: boolean;
  distance_km?: number;
}

export interface Auction {
  id: string;
  listing_id: string;
  seller_id: string;
  starting_price: number;
  current_price: number;
  min_bid_increment: number;
  start_time: string;
  end_time: string;
  status: AuctionStatus;
  winner_id?: string;
  bid_count: number;
  created_at: string;
  winner?: UserProfile;
  bids?: Bid[];
}

export interface Bid {
  id: string;
  auction_id: string;
  bidder_id: string;
  amount: number;
  created_at: string;
  bidder?: UserProfile;
}

export interface Need {
  id: string;
  user_id: string;
  title: string;
  description: string;
  category_id: string;
  max_budget?: number;
  city: string;
  neighborhood: string;
  latitude: number;
  longitude: number;
  radius_km: number;
  status: NeedStatus;
  created_at: string;
  user?: UserProfile;
  category?: Category;
  responses_count?: number;
  distance_km?: number;
}

export interface NeedResponse {
  id: string;
  need_id: string;
  seller_id: string;
  listing_id?: string;
  offer_price?: number;
  message: string;
  created_at: string;
  seller?: UserProfile;
  listing?: Listing;
}

export interface ExchangeRequest {
  id: string;
  listing_id: string;
  requester_id: string;
  offered_listing_id?: string;
  offered_item_description: string;
  status: ExchangeStatus;
  requester_confirmed: boolean;
  owner_confirmed: boolean;
  created_at: string;
  listing?: Listing;
  requester?: UserProfile;
  offered_listing?: Listing;
}

export interface Conversation {
  id: string;
  listing_id?: string;
  participant1_id: string;
  participant2_id: string;
  last_message_text?: string;
  last_message_at: string;
  created_at: string;
  listing?: Listing;
  other_participant?: UserProfile;
  unread_count?: number;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  message_text: string;
  is_read: boolean;
  created_at: string;
  sender?: UserProfile;
}

export interface Review {
  id: string;
  reviewer_id: string;
  reviewee_id: string;
  listing_id?: string;
  rating: number;
  comment?: string;
  created_at: string;
  reviewer?: UserProfile;
}

export interface Report {
  id: string;
  reporter_id: string;
  target_type: 'listing' | 'user' | 'message';
  target_id: string;
  reason: ReportReason;
  details?: string;
  status: 'PENDING' | 'REVIEWED' | 'ACTION_TAKEN' | 'DISMISSED';
  admin_notes?: string;
  created_at: string;
  reporter?: UserProfile;
}

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  body: string;
  link_url?: string;
  is_read: boolean;
  created_at: string;
}
