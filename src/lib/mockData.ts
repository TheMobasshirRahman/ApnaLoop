import { Listing, Category, Auction, Need, UserProfile, Conversation, Message } from '@/types/marketplace';

export const MOCK_CATEGORIES: Category[] = [
  { id: 'cat-1', name_en: 'Electronics & Gadgets', name_hi: 'इलेक्ट्रॉनिक्स और गैजेट्स', slug: 'electronics', icon_name: 'Smartphone', display_order: 1 },
  { id: 'cat-2', name_en: 'Laptops & Computers', name_hi: 'लैपटॉप और कंप्यूटर', slug: 'computers', icon_name: 'Laptop', display_order: 2 },
  { id: 'cat-3', name_en: 'Books & Study Material', name_hi: 'किताबें और अध्ययन सामग्री', slug: 'books', icon_name: 'BookOpen', display_order: 3 },
  { id: 'cat-4', name_en: 'Furniture & Decor', name_hi: 'फर्नीचर और सजावट', slug: 'furniture', icon_name: 'Armchair', display_order: 4 },
  { id: 'cat-5', name_en: 'Bicycles & Rides', name_hi: 'साइकिल और राइड्स', slug: 'bicycles', icon_name: 'Bike', display_order: 5 },
  { id: 'cat-6', name_en: 'Gaming & Consoles', name_hi: 'गेमिंग और कंसोल', slug: 'gaming', icon_name: 'Gamepad2', display_order: 6 },
  { id: 'cat-7', name_en: 'Home Appliances', name_hi: 'घरेलू उपकरण', slug: 'home-appliances', icon_name: 'Tv', display_order: 7 },
  { id: 'cat-8', name_en: 'Hostel & PG Essentials', name_hi: 'हॉस्टल और पीजी का सामान', slug: 'hostel-essentials', icon_name: 'Bed', display_order: 8 },
];

export const MOCK_USERS: Record<string, UserProfile> = {
  'user-1': {
    id: 'user-1',
    email: 'aryan.sharma@galgotias.edu',
    full_name: 'Aryan Sharma',
    avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    bio: 'B.Tech CSE 3rd Year @ Galgotias University. Tech & Gaming enthusiast.',
    preferred_language: 'en',
    city: 'Greater Noida',
    neighborhood: 'Knowledge Park III',
    latitude: 28.4744,
    longitude: 77.5040,
    rating_avg: 4.9,
    rating_count: 18,
    transaction_count: 24,
    is_verified: true,
    created_at: '2026-01-15T10:00:00Z',
  },
  'user-2': {
    id: 'user-2',
    email: 'priya.verma@sharda.ac.in',
    full_name: 'Priya Verma',
    avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    bio: 'Medical Student @ Sharda University. Selling notes and extra room appliances.',
    preferred_language: 'hi',
    city: 'Greater Noida',
    neighborhood: 'Knowledge Park III',
    latitude: 28.4750,
    longitude: 77.5020,
    rating_avg: 5.0,
    rating_count: 12,
    transaction_count: 15,
    is_verified: true,
    created_at: '2026-02-10T12:00:00Z',
  },
  'user-3': {
    id: 'user-3',
    email: 'vikram.singh@gmail.com',
    full_name: 'Vikram Singh',
    avatar_url: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80',
    bio: 'Resident of Pari Chowk. Avid reader & gadget collector.',
    preferred_language: 'en',
    city: 'Greater Noida',
    neighborhood: 'Pari Chowk',
    latitude: 28.4673,
    longitude: 77.5138,
    rating_avg: 4.8,
    rating_count: 31,
    transaction_count: 42,
    is_verified: true,
    created_at: '2025-11-20T08:30:00Z',
  },
  'user-4': {
    id: 'user-4',
    email: 'rohit.mehta@bennett.edu.in',
    full_name: 'Rohit Mehta',
    avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    bio: 'Bennett University student. Passionate cyclist and gamer.',
    preferred_language: 'en',
    city: 'Greater Noida',
    neighborhood: 'Sector 62 (Noida)',
    latitude: 28.6280,
    longitude: 77.3649,
    rating_avg: 4.7,
    rating_count: 9,
    transaction_count: 11,
    is_verified: false,
    created_at: '2026-03-01T14:15:00Z',
  }
};

export const MOCK_LISTINGS: Listing[] = [
  // 1. SELL - Bicycle
  {
    id: 'list-1',
    seller_id: 'user-1',
    title: 'Hero Sprint 26T Mountain Bicycle – Front Suspension',
    description: 'Perfect for campus commuting in Knowledge Park. Well-maintained, front disc brake, newly replaced dual-compound tires and water bottle holder.',
    category_id: 'cat-5',
    listing_type: 'SELL',
    price: 3400,
    is_negotiable: true,
    condition: 'USED_GOOD',
    status: 'ACTIVE',
    city: 'Greater Noida',
    neighborhood: 'Knowledge Park III',
    latitude: 28.4744,
    longitude: 77.5040,
    view_count: 142,
    favorite_count: 19,
    featured: true,
    created_at: new Date(Date.now() - 3600000 * 5).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 5).toISOString(),
    seller: MOCK_USERS['user-1'],
    category: MOCK_CATEGORIES[4],
    images: [
      { id: 'img-1', listing_id: 'list-1', image_url: 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=800&auto=format&fit=crop&q=80', is_primary: true, display_order: 1 },
      { id: 'img-2', listing_id: 'list-1', image_url: 'https://images.unsplash.com/photo-1507035895480-2b3156c31fc8?w=800&auto=format&fit=crop&q=80', is_primary: false, display_order: 2 }
    ]
  },

  // 2. EXCHANGE - Gaming Controller for Mechanical Keyboard
  {
    id: 'list-2',
    seller_id: 'user-4',
    title: 'Xbox Wireless Controller (Robot White)',
    description: 'Original Microsoft Xbox Series X/S Controller with Bluetooth. Works with PC and Mobile. Flawless condition with original box.',
    category_id: 'cat-6',
    listing_type: 'EXCHANGE',
    price: 0,
    is_negotiable: false,
    condition: 'LIKE_NEW',
    status: 'ACTIVE',
    has_item_description: 'Xbox Series Wireless Controller (Robot White, 9/10 condition, with box)',
    wants_item_description: '60% or TKL Mechanical Keyboard with Red or Brown tactile switches',
    city: 'Greater Noida',
    neighborhood: 'Alpha 1',
    latitude: 28.4812,
    longitude: 77.5186,
    view_count: 98,
    favorite_count: 14,
    featured: true,
    created_at: new Date(Date.now() - 3600000 * 12).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 12).toISOString(),
    seller: MOCK_USERS['user-4'],
    category: MOCK_CATEGORIES[5],
    images: [
      { id: 'img-3', listing_id: 'list-2', image_url: 'https://images.unsplash.com/photo-1600080972464-8e5f35f63d08?w=800&auto=format&fit=crop&q=80', is_primary: true, display_order: 1 }
    ]
  },

  // 3. AUCTION - Mechanical Keyboard Blitz Auction
  {
    id: 'list-3',
    seller_id: 'user-3',
    title: 'Keychron K2 RGB Wireless Mechanical Keyboard (Gateron Brown)',
    description: 'Selling my spare Keychron K2 hot-swappable keyboard with Mac and Windows keycaps. Rapid 30-minute blitz auction for quick local pickup at Pari Chowk!',
    category_id: 'cat-2',
    listing_type: 'AUCTION',
    price: 2400,
    is_negotiable: false,
    condition: 'LIKE_NEW',
    status: 'ACTIVE',
    city: 'Greater Noida',
    neighborhood: 'Pari Chowk',
    latitude: 28.4673,
    longitude: 77.5138,
    view_count: 310,
    favorite_count: 45,
    featured: true,
    created_at: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    updated_at: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    seller: MOCK_USERS['user-3'],
    category: MOCK_CATEGORIES[1],
    images: [
      { id: 'img-4', listing_id: 'list-3', image_url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80', is_primary: true, display_order: 1 }
    ],
    auction: {
      id: 'auc-1',
      listing_id: 'list-3',
      seller_id: 'user-3',
      starting_price: 1500,
      current_price: 2400,
      min_bid_increment: 100,
      start_time: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
      end_time: new Date(Date.now() + 1000 * 60 * 75).toISOString(), // 75 mins remaining
      status: 'ACTIVE',
      winner_id: 'user-1',
      bid_count: 6,
      created_at: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
      bids: [
        { id: 'b-1', auction_id: 'auc-1', bidder_id: 'user-2', amount: 1600, created_at: new Date(Date.now() - 1000 * 60 * 12).toISOString(), bidder: MOCK_USERS['user-2'] },
        { id: 'b-2', auction_id: 'auc-1', bidder_id: 'user-4', amount: 1800, created_at: new Date(Date.now() - 1000 * 60 * 9).toISOString(), bidder: MOCK_USERS['user-4'] },
        { id: 'b-3', auction_id: 'auc-1', bidder_id: 'user-2', amount: 2000, created_at: new Date(Date.now() - 1000 * 60 * 6).toISOString(), bidder: MOCK_USERS['user-2'] },
        { id: 'b-4', auction_id: 'auc-1', bidder_id: 'user-1', amount: 2400, created_at: new Date(Date.now() - 1000 * 60 * 2).toISOString(), bidder: MOCK_USERS['user-1'] }
      ]
    }
  },

  // 4. SELL - Study Desk
  {
    id: 'list-4',
    seller_id: 'user-2',
    title: 'Solid Engineered Wood Study Table with Bookshelf Rack',
    description: 'Compact study table with 3 shelves on the side. Fits standard PG/hostel rooms nicely. Minimal signs of use.',
    category_id: 'cat-4',
    listing_type: 'SELL',
    price: 1800,
    is_negotiable: true,
    condition: 'USED_GOOD',
    status: 'ACTIVE',
    city: 'Greater Noida',
    neighborhood: 'Knowledge Park III',
    latitude: 28.4750,
    longitude: 77.5020,
    view_count: 76,
    favorite_count: 11,
    created_at: new Date(Date.now() - 3600000 * 18).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 18).toISOString(),
    seller: MOCK_USERS['user-2'],
    category: MOCK_CATEGORIES[3],
    images: [
      { id: 'img-5', listing_id: 'list-4', image_url: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=800&auto=format&fit=crop&q=80', is_primary: true, display_order: 1 }
    ]
  },

  // 5. SELL - Engineering Gate Books
  {
    id: 'list-5',
    seller_id: 'user-1',
    title: 'Made Easy GATE Computer Science (Full Set 12 Books)',
    description: 'Complete 2025/2026 edition notes + past 15 year solved papers. Very clean with minimal pencil highlights. Helpful for 3rd/4th year CSE students.',
    category_id: 'cat-3',
    listing_type: 'SELL',
    price: 1200,
    is_negotiable: false,
    condition: 'USED_GOOD',
    status: 'ACTIVE',
    city: 'Greater Noida',
    neighborhood: 'Knowledge Park III',
    latitude: 28.4744,
    longitude: 77.5040,
    view_count: 115,
    favorite_count: 22,
    created_at: new Date(Date.now() - 3600000 * 28).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 28).toISOString(),
    seller: MOCK_USERS['user-1'],
    category: MOCK_CATEGORIES[2],
    images: [
      { id: 'img-6', listing_id: 'list-5', image_url: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=800&auto=format&fit=crop&q=80', is_primary: true, display_order: 1 }
    ]
  },

  // 6. AUCTION - Sony WH-1000XM4
  {
    id: 'list-6',
    seller_id: 'user-4',
    title: 'Sony WH-1000XM4 Noise Cancelling Wireless Headphones',
    description: 'Active Noise Cancelling flagship headphones in Midnight Black. 30h battery life. Comes with hard case, AUX cable, and charging wire.',
    category_id: 'cat-1',
    listing_type: 'AUCTION',
    price: 9500,
    is_negotiable: false,
    condition: 'LIKE_NEW',
    status: 'ACTIVE',
    city: 'Noida',
    neighborhood: 'Sector 62',
    latitude: 28.6280,
    longitude: 77.3649,
    view_count: 240,
    favorite_count: 50,
    featured: true,
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 2).toISOString(),
    seller: MOCK_USERS['user-4'],
    category: MOCK_CATEGORIES[0],
    images: [
      { id: 'img-7', listing_id: 'list-6', image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80', is_primary: true, display_order: 1 }
    ],
    auction: {
      id: 'auc-2',
      listing_id: 'list-6',
      seller_id: 'user-4',
      starting_price: 7000,
      current_price: 9500,
      min_bid_increment: 250,
      start_time: new Date(Date.now() - 3600000 * 2).toISOString(),
      end_time: new Date(Date.now() + 3600000 * 4).toISOString(), // 4h remaining
      status: 'ACTIVE',
      winner_id: 'user-3',
      bid_count: 8,
      created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
      bids: [
        { id: 'b-5', auction_id: 'auc-2', bidder_id: 'user-1', amount: 7500, created_at: new Date(Date.now() - 3600000 * 1.5).toISOString() },
        { id: 'b-6', auction_id: 'auc-2', bidder_id: 'user-3', amount: 9500, created_at: new Date(Date.now() - 3600000 * 0.5).toISOString() }
      ]
    }
  }
];

export const MOCK_NEEDS: Need[] = [
  {
    id: 'need-1',
    user_id: 'user-2',
    title: 'Urgent: Looking for a working Mini Induction Cooktop / Electric Kettle',
    description: 'Moving into hostel in Knowledge Park II. Need a clean induction cooktop (Prestige/Pigeon) or electric kettle with temperature control for making tea/noodles.',
    category_id: 'cat-7',
    max_budget: 1200,
    city: 'Greater Noida',
    neighborhood: 'Knowledge Park II',
    latitude: 28.4710,
    longitude: 77.4980,
    radius_km: 4,
    status: 'OPEN',
    created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
    user: MOCK_USERS['user-2'],
    category: MOCK_CATEGORIES[6],
    responses_count: 3
  },
  {
    id: 'need-2',
    user_id: 'user-1',
    title: 'Need 24-inch or 27-inch HDMI Monitor for Coding Setup',
    description: 'Looking for a 1080p or 1440p monitor with HDMI/DisplayPort. IPS panel preferred for coding and project demo. Can pick up locally anywhere in Greater Noida.',
    category_id: 'cat-2',
    max_budget: 5000,
    city: 'Greater Noida',
    neighborhood: 'Knowledge Park III',
    latitude: 28.4744,
    longitude: 77.5040,
    radius_km: 8,
    status: 'OPEN',
    created_at: new Date(Date.now() - 3600000 * 10).toISOString(),
    user: MOCK_USERS['user-1'],
    category: MOCK_CATEGORIES[1],
    responses_count: 2
  },
  {
    id: 'need-3',
    user_id: 'user-3',
    title: 'Looking for Badminton Rackets & Feather Shuttles (Yonex / Li-Ning)',
    description: 'Need a pair of graphite rackets for evening games at Greater Noida Indoor Sports Stadium.',
    category_id: 'cat-8',
    max_budget: 1500,
    city: 'Greater Noida',
    neighborhood: 'Beta 1',
    latitude: 28.4878,
    longitude: 77.5122,
    radius_km: 5,
    status: 'OPEN',
    created_at: new Date(Date.now() - 3600000 * 16).toISOString(),
    user: MOCK_USERS['user-3'],
    category: MOCK_CATEGORIES[7],
    responses_count: 1
  }
];

export const MOCK_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv-1',
    listing_id: 'list-1',
    participant1_id: 'user-2',
    participant2_id: 'user-1',
    last_message_text: 'Hi Aryan! Is the Hero cycle available for a quick test ride near Galgotias Gate 2?',
    last_message_at: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
    created_at: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    listing: MOCK_LISTINGS[0],
    other_participant: MOCK_USERS['user-1'],
    unread_count: 1
  }
];

export const MOCK_MESSAGES: Record<string, Message[]> = {
  'conv-1': [
    {
      id: 'm-1',
      conversation_id: 'conv-1',
      sender_id: 'user-2',
      message_text: 'Hello! I saw your listing for the Hero Sprint 26T bicycle.',
      is_read: true,
      created_at: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
      sender: MOCK_USERS['user-2']
    },
    {
      id: 'm-2',
      conversation_id: 'conv-1',
      sender_id: 'user-1',
      message_text: 'Hi Priya! Yes, it is available and in great condition.',
      is_read: true,
      created_at: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
      sender: MOCK_USERS['user-1']
    },
    {
      id: 'm-3',
      conversation_id: 'conv-1',
      sender_id: 'user-2',
      message_text: 'Hi Aryan! Is the Hero cycle available for a quick test ride near Galgotias Gate 2?',
      is_read: false,
      created_at: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
      sender: MOCK_USERS['user-2']
    }
  ]
};
