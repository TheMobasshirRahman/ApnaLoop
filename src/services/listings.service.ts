import type { SupabaseClient } from '@supabase/supabase-js';
import { Listing, Category, Auction } from '@/types/marketplace';
import { MOCK_LISTINGS, MOCK_CATEGORIES, MOCK_USERS } from '@/lib/mockData';
import { calculateDistanceKm, DEFAULT_LOCATION } from '@/lib/geo';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { BlocksService } from './blocks.service';

export interface ListingFilterOptions {
  searchQuery?: string;
  categoryId?: string;
  listingType?: 'ALL' | 'SELL' | 'EXCHANGE' | 'AUCTION';
  maxDistanceKm?: number;
  minPrice?: number;
  maxPrice?: number;
  condition?: string;
  sortBy?: 'newest' | 'distance' | 'price_asc' | 'price_desc';
  userCoords?: { latitude: number; longitude: number };
  /** Current viewer's id — when set, listings from users they've blocked are excluded. */
  viewerId?: string;
}

const LISTING_SELECT = `
  *,
  category:categories(*),
  seller:profiles!listings_seller_id_fkey(*),
  images:listing_images(*),
  auction:auctions(*, bids(*, bidder:profiles(*)))
`;

// In-memory store used only when Supabase isn't configured (demo/offline mode).
let dynamicListings: Listing[] = [...MOCK_LISTINGS];

function normalizeListingRow(row: any): Listing {
  const auction = Array.isArray(row.auction) ? row.auction[0] : row.auction;
  return { ...row, auction } as Listing;
}

export const ListingsService = {
  async getCategories(): Promise<Category[]> {
    if (isSupabaseConfigured()) {
      const supabase = createClient();
      const { data, error } = await supabase.from('categories').select('*').order('display_order');
      if (error) throw new Error(`Failed to load categories: ${error.message}`);
      return (data as Category[]) || [];
    }
    return MOCK_CATEGORIES;
  },

  async getListings(filters: ListingFilterOptions = {}): Promise<Listing[]> {
    const coords = filters.userCoords || DEFAULT_LOCATION;

    if (isSupabaseConfigured()) {
      const supabase = createClient();
      let query = supabase
        .from('listings')
        .select(LISTING_SELECT)
        .eq('status', 'ACTIVE')
        .order('created_at', { ascending: false })
        .order('created_at', { foreignTable: 'auctions.bids', ascending: false })
        .order('display_order', { foreignTable: 'listing_images', ascending: true })
        .limit(60);

      if (filters.searchQuery) {
        // Postgres full-text search (title/category/description, weighted —
        // see migration 012) instead of a plain ILIKE scan.
        query = query.textSearch('search_vector', filters.searchQuery.trim(), {
          type: 'websearch',
          config: 'english',
        });
      }
      if (filters.categoryId && filters.categoryId !== 'all') {
        query = query.eq('category_id', filters.categoryId);
      }
      if (filters.listingType && filters.listingType !== 'ALL') {
        query = query.eq('listing_type', filters.listingType);
      }
      if (filters.minPrice !== undefined && filters.minPrice > 0) {
        query = query.gte('price', filters.minPrice);
      }
      if (filters.maxPrice !== undefined && filters.maxPrice > 0) {
        query = query.lte('price', filters.maxPrice);
      }
      if (filters.condition && filters.condition !== 'all') {
        query = query.eq('condition', filters.condition);
      }
      if (filters.viewerId) {
        const blockedIds = await BlocksService.getBlockedUserIds(filters.viewerId);
        if (blockedIds.length > 0) {
          query = query.not('seller_id', 'in', `(${blockedIds.join(',')})`);
        }
      }

      const { data, error } = await query;
      if (error) throw new Error(`Failed to load listings: ${error.message}`);

      let items: Listing[] = (data || []).map((row: any) => ({
        ...normalizeListingRow(row),
        distance_km: calculateDistanceKm(coords.latitude, coords.longitude, row.latitude, row.longitude),
      }));

      if (filters.maxDistanceKm && filters.maxDistanceKm > 0) {
        items = items.filter((i) => (i.distance_km ?? 0) <= filters.maxDistanceKm!);
      }

      if (filters.sortBy === 'distance') {
        items.sort((a, b) => (a.distance_km ?? 0) - (b.distance_km ?? 0));
      } else if (filters.sortBy === 'price_asc') {
        items.sort((a, b) => a.price - b.price);
      } else if (filters.sortBy === 'price_desc') {
        items.sort((a, b) => b.price - a.price);
      }
      // 'newest' (default) is already applied by the query's .order() above.

      return items;
    }

    // ---- Mock/demo path ----
    let items = [...dynamicListings];

    items = items.map((item) => ({
      ...item,
      distance_km: calculateDistanceKm(coords.latitude, coords.longitude, item.latitude, item.longitude),
    }));

    if (filters.searchQuery) {
      const q = filters.searchQuery.toLowerCase();
      items = items.filter(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          i.description.toLowerCase().includes(q) ||
          i.neighborhood.toLowerCase().includes(q)
      );
    }

    if (filters.categoryId && filters.categoryId !== 'all') {
      items = items.filter((i) => i.category_id === filters.categoryId || i.category?.slug === filters.categoryId);
    }

    if (filters.listingType && filters.listingType !== 'ALL') {
      items = items.filter((i) => i.listing_type === filters.listingType);
    }

    if (filters.maxDistanceKm && filters.maxDistanceKm > 0) {
      items = items.filter((i) => (i.distance_km ?? 0) <= filters.maxDistanceKm!);
    }

    if (filters.minPrice !== undefined && filters.minPrice > 0) {
      items = items.filter((i) => i.price >= filters.minPrice!);
    }
    if (filters.maxPrice !== undefined && filters.maxPrice > 0) {
      items = items.filter((i) => i.price <= filters.maxPrice!);
    }

    if (filters.condition && filters.condition !== 'all') {
      items = items.filter((i) => i.condition === filters.condition);
    }

    if (filters.sortBy === 'distance') {
      items.sort((a, b) => (a.distance_km ?? 0) - (b.distance_km ?? 0));
    } else if (filters.sortBy === 'price_asc') {
      items.sort((a, b) => a.price - b.price);
    } else if (filters.sortBy === 'price_desc') {
      items.sort((a, b) => b.price - a.price);
    } else {
      items.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    }

    return items;
  },

  /**
   * `serverClient` lets Server Components / route handlers pass a
   * `createServerSupabaseClient()` instance instead of the browser client —
   * needed for SSR (generateMetadata, initial page render) since
   * `createClient()` here is built for a browser context.
   */
  async getListingById(id: string, userCoords = DEFAULT_LOCATION, serverClient?: SupabaseClient): Promise<Listing | null> {
    if (isSupabaseConfigured()) {
      const supabase = serverClient || createClient();
      const { data, error } = await supabase
        .from('listings')
        .select(LISTING_SELECT)
        .order('created_at', { foreignTable: 'auctions.bids', ascending: false })
        .order('display_order', { foreignTable: 'listing_images', ascending: true })
        .eq('id', id)
        .maybeSingle();

      if (error) throw new Error(`Failed to load listing: ${error.message}`);
      if (!data) return null;

      return {
        ...normalizeListingRow(data),
        distance_km: calculateDistanceKm(userCoords.latitude, userCoords.longitude, (data as any).latitude, (data as any).longitude),
      };
    }

    // ---- Mock/demo path ----
    const item = dynamicListings.find((l) => l.id === id || l.auction?.id === id);
    if (!item) return null;

    return {
      ...item,
      distance_km: calculateDistanceKm(userCoords.latitude, userCoords.longitude, item.latitude, item.longitude),
      images:
        item.images && item.images.length > 0
          ? item.images
          : [
              {
                id: 'def-1',
                listing_id: item.id,
                image_url: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800&auto=format&fit=crop&q=80',
                is_primary: true,
                display_order: 1,
              },
            ],
    };
  },

  async createListing(
    data: Partial<Listing> & { imageUrls?: string[]; auction_duration_hours?: number }
  ): Promise<Listing> {
    if (isSupabaseConfigured()) {
      if (!data.seller_id) throw new Error('You must be signed in to create a listing.');
      const supabase = createClient();

      const { data: inserted, error: insertError } = await supabase
        .from('listings')
        .insert({
          seller_id: data.seller_id,
          title: data.title || 'Untitled Listing',
          description: data.description || '',
          category_id: data.category_id,
          listing_type: data.listing_type || 'SELL',
          price: data.price ?? 0,
          is_negotiable: data.is_negotiable ?? true,
          condition: data.condition || 'USED_GOOD',
          has_item_description: data.has_item_description,
          wants_item_description: data.wants_item_description,
          city: data.city || 'Greater Noida',
          neighborhood: data.neighborhood || 'Knowledge Park III',
          latitude: data.latitude ?? DEFAULT_LOCATION.latitude,
          longitude: data.longitude ?? DEFAULT_LOCATION.longitude,
        })
        .select()
        .single();

      if (insertError || !inserted) {
        throw new Error(`Failed to create listing: ${insertError?.message || 'unknown error'}`);
      }

      const imageUrls =
        data.imageUrls && data.imageUrls.length > 0
          ? data.imageUrls
          : ['https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800&auto=format&fit=crop&q=80'];

      const { data: images, error: imagesError } = await supabase
        .from('listing_images')
        .insert(
          imageUrls.map((url, idx) => ({
            listing_id: inserted.id,
            image_url: url,
            is_primary: idx === 0,
            display_order: idx + 1,
          }))
        )
        .select();

      if (imagesError) {
        throw new Error(`Listing was created but photos failed to save: ${imagesError.message}`);
      }

      let auction: Auction | undefined;
      if (data.listing_type === 'AUCTION') {
        const durationHours = data.auction_duration_hours || 2;
        const startingPrice = data.price || 500;
        const { data: auctionRow, error: auctionError } = await supabase
          .from('auctions')
          .insert({
            listing_id: inserted.id,
            seller_id: data.seller_id,
            starting_price: startingPrice,
            current_price: startingPrice,
            min_bid_increment: 50,
            end_time: new Date(Date.now() + durationHours * 3600000).toISOString(),
          })
          .select()
          .single();

        if (auctionError) {
          throw new Error(`Listing was created but the auction could not be started: ${auctionError.message}`);
        }
        auction = { ...(auctionRow as any), bids: [] } as Auction;
      }

      const categories = await this.getCategories();

      return {
        ...(inserted as any),
        category: categories.find((c) => c.id === inserted.category_id),
        seller: data.seller,
        images: images || [],
        auction,
      } as Listing;
    }

    // ---- Mock/demo path ----
    const newId = `list-${Date.now()}`;
    // Real seller identity comes from the caller (useAuth()'s profile/userId) so
    // a genuinely signed-up user's own name/rating show up on their listings —
    // falls back to the mock demo user only when nothing is passed (mock mode).
    const seller = data.seller || MOCK_USERS[data.seller_id || 'user-1'] || MOCK_USERS['user-1'];

    const newListing: Listing = {
      id: newId,
      seller_id: seller.id,
      title: data.title || 'Untitled Listing',
      description: data.description || '',
      category_id: data.category_id || 'cat-1',
      listing_type: data.listing_type || 'SELL',
      price: data.price || 0,
      is_negotiable: data.is_negotiable ?? true,
      condition: data.condition || 'USED_GOOD',
      status: 'ACTIVE',
      has_item_description: data.has_item_description,
      wants_item_description: data.wants_item_description,
      city: data.city || 'Greater Noida',
      neighborhood: data.neighborhood || 'Knowledge Park III',
      latitude: data.latitude || DEFAULT_LOCATION.latitude,
      longitude: data.longitude || DEFAULT_LOCATION.longitude,
      view_count: 1,
      favorite_count: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      seller: seller,
      category: MOCK_CATEGORIES.find((c) => c.id === data.category_id) || MOCK_CATEGORIES[0],
      images: (data.imageUrls && data.imageUrls.length > 0
        ? data.imageUrls
        : ['https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800&auto=format&fit=crop&q=80']
      ).map((url, idx) => ({
        id: `img-${Date.now()}-${idx}`,
        listing_id: newId,
        image_url: url,
        is_primary: idx === 0,
        display_order: idx + 1,
      })),
    };

    if (data.listing_type === 'AUCTION') {
      const durationHours = data.auction_duration_hours || 2;
      newListing.auction = {
        id: `auc-${Date.now()}`,
        listing_id: newId,
        seller_id: seller.id,
        starting_price: data.price || 500,
        current_price: data.price || 500,
        min_bid_increment: 50,
        start_time: new Date().toISOString(),
        end_time: new Date(Date.now() + durationHours * 3600000).toISOString(),
        status: 'ACTIVE',
        bid_count: 0,
        created_at: new Date().toISOString(),
        bids: [],
      };
    }

    dynamicListings = [newListing, ...dynamicListings];
    return newListing;
  },

  async toggleFavorite(listingId: string): Promise<boolean> {
    if (isSupabaseConfigured()) {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error('You must be signed in to save favorites.');

      const { data: existing } = await supabase
        .from('favorites')
        .select('id')
        .eq('user_id', user.id)
        .eq('listing_id', listingId)
        .maybeSingle();

      if (existing) {
        const { error } = await supabase.from('favorites').delete().eq('id', existing.id);
        if (error) throw new Error(`Failed to remove favorite: ${error.message}`);
        return false;
      }

      const { error } = await supabase.from('favorites').insert({ user_id: user.id, listing_id: listingId });
      if (error) throw new Error(`Failed to save favorite: ${error.message}`);
      return true;
    }

    // ---- Mock/demo path ----
    const item = dynamicListings.find((l) => l.id === listingId);
    if (item) {
      item.is_favorited = !item.is_favorited;
      item.favorite_count = (item.favorite_count || 0) + (item.is_favorited ? 1 : -1);
      return item.is_favorited;
    }
    return false;
  },
};
