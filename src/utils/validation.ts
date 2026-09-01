import { z } from 'zod';

export const createListingSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(100, 'Title cannot exceed 100 characters'),
  description: z.string().min(15, 'Please provide at least 15 characters of description'),
  category_id: z.string().min(1, 'Please select a category'),
  subcategory_id: z.string().optional(),
  listing_type: z.enum(['SELL', 'EXCHANGE', 'AUCTION']),
  price: z.coerce.number().min(0, 'Price cannot be negative').default(0),
  is_negotiable: z.boolean().default(true),
  condition: z.enum(['NEW', 'LIKE_NEW', 'USED_GOOD', 'USED_FAIR', 'REFURBISHED']),
  
  // Exchange fields
  has_item_description: z.string().optional(),
  wants_item_description: z.string().optional(),
  
  // Auction fields
  starting_price: z.coerce.number().min(10, 'Starting price must be at least ₹10').optional(),
  min_bid_increment: z.coerce.number().min(10, 'Increment must be at least ₹10').default(50),
  auction_duration_hours: z.coerce.number().min(0.5).max(72).default(2),
  
  // Location
  city: z.string().default('Greater Noida'),
  neighborhood: z.string().default('Knowledge Park III'),
  latitude: z.number().default(28.4744),
  longitude: z.number().default(77.5040),
  images: z.array(z.string()).min(1, 'Please upload at least 1 photo').max(5, 'Maximum 5 photos allowed'),
});

export const createNeedSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(120),
  description: z.string().min(10, 'Please provide more details on what you need'),
  category_id: z.string().min(1, 'Please select a category'),
  max_budget: z.coerce.number().min(0).optional(),
  city: z.string().default('Greater Noida'),
  neighborhood: z.string().default('Knowledge Park III'),
  radius_km: z.coerce.number().min(1).max(30).default(5),
});

export const placeBidSchema = z.object({
  auction_id: z.string().min(1),
  amount: z.coerce.number().min(1, 'Bid amount must be positive'),
});

export const sendExchangeProposalSchema = z.object({
  listing_id: z.string().min(1),
  offered_item_description: z.string().min(10, 'Please describe what you are offering in exchange'),
  offered_listing_id: z.string().optional(),
});

export const createReportSchema = z.object({
  target_type: z.enum(['listing', 'user', 'message']),
  target_id: z.string().min(1),
  reason: z.enum(['SCAM', 'FAKE_PRODUCT', 'OFFENSIVE_CONTENT', 'SPAM', 'PROHIBITED_ITEM', 'SUSPICIOUS_BEHAVIOR', 'OTHER']),
  details: z.string().optional(),
});
