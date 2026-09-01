import { Need, NeedResponse } from '@/types/marketplace';
import { MOCK_NEEDS, MOCK_CATEGORIES, MOCK_USERS } from '@/lib/mockData';
import { calculateDistanceKm, DEFAULT_LOCATION } from '@/lib/geo';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';

let dynamicNeeds: Need[] = [...MOCK_NEEDS];
let dynamicResponses: NeedResponse[] = [];

const NEED_SELECT = '*, category:categories(*), user:profiles(*)';

export const NeedsService = {
  async getNeeds(userCoords = DEFAULT_LOCATION, maxDistanceKm?: number): Promise<Need[]> {
    if (isSupabaseConfigured()) {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('needs')
        .select(NEED_SELECT)
        .eq('status', 'OPEN')
        .order('created_at', { ascending: false });

      if (error) throw new Error(`Failed to load needs: ${error.message}`);

      let items: Need[] = (data || []).map((row: any) => ({
        ...row,
        distance_km: calculateDistanceKm(userCoords.latitude, userCoords.longitude, row.latitude, row.longitude),
      }));

      if (maxDistanceKm && maxDistanceKm > 0) {
        items = items.filter((n) => (n.distance_km ?? 0) <= maxDistanceKm);
      }

      return items;
    }

    // ---- Mock/demo path ----
    let items = dynamicNeeds.map((n) => ({
      ...n,
      distance_km: calculateDistanceKm(userCoords.latitude, userCoords.longitude, n.latitude, n.longitude),
    }));

    if (maxDistanceKm && maxDistanceKm > 0) {
      items = items.filter((n) => (n.distance_km ?? 0) <= maxDistanceKm);
    }

    return items.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  async getNeedById(id: string, userCoords = DEFAULT_LOCATION): Promise<Need | null> {
    if (isSupabaseConfigured()) {
      const supabase = createClient();
      const { data, error } = await supabase.from('needs').select(NEED_SELECT).eq('id', id).maybeSingle();
      if (error) throw new Error(`Failed to load need: ${error.message}`);
      if (!data) return null;
      return {
        ...(data as any),
        distance_km: calculateDistanceKm(userCoords.latitude, userCoords.longitude, (data as any).latitude, (data as any).longitude),
      };
    }

    const need = dynamicNeeds.find((n) => n.id === id);
    if (!need) return null;
    return {
      ...need,
      distance_km: calculateDistanceKm(userCoords.latitude, userCoords.longitude, need.latitude, need.longitude),
    };
  },

  async createNeed(data: {
    title: string;
    description: string;
    category_id: string;
    max_budget?: number;
    city?: string;
    neighborhood?: string;
    radius_km?: number;
    userId?: string;
  }): Promise<Need> {
    if (isSupabaseConfigured()) {
      if (!data.userId) throw new Error('You must be signed in to post a need.');
      const supabase = createClient();

      const { data: inserted, error } = await supabase
        .from('needs')
        .insert({
          user_id: data.userId,
          title: data.title,
          description: data.description,
          category_id: data.category_id,
          max_budget: data.max_budget,
          city: data.city || 'Greater Noida',
          neighborhood: data.neighborhood || 'Knowledge Park III',
          latitude: DEFAULT_LOCATION.latitude,
          longitude: DEFAULT_LOCATION.longitude,
          radius_km: data.radius_km || 5,
        })
        .select(NEED_SELECT)
        .single();

      if (error || !inserted) throw new Error(`Failed to post need: ${error?.message || 'unknown error'}`);
      return inserted as Need;
    }

    // ---- Mock/demo path ----
    const user = MOCK_USERS[data.userId || 'user-1'];
    const newNeed: Need = {
      id: `need-${Date.now()}`,
      user_id: user.id,
      title: data.title,
      description: data.description,
      category_id: data.category_id,
      max_budget: data.max_budget,
      city: data.city || 'Greater Noida',
      neighborhood: data.neighborhood || 'Knowledge Park III',
      latitude: DEFAULT_LOCATION.latitude,
      longitude: DEFAULT_LOCATION.longitude,
      radius_km: data.radius_km || 5,
      status: 'OPEN',
      created_at: new Date().toISOString(),
      user: user,
      category: MOCK_CATEGORIES.find((c) => c.id === data.category_id) || MOCK_CATEGORIES[0],
      responses_count: 0,
    };

    dynamicNeeds = [newNeed, ...dynamicNeeds];
    return newNeed;
  },

  async respondToNeed(params: {
    needId: string;
    message: string;
    offerPrice?: number;
    sellerId?: string;
  }): Promise<NeedResponse> {
    if (isSupabaseConfigured()) {
      if (!params.sellerId) throw new Error('You must be signed in to respond to a need.');
      const supabase = createClient();

      const { data, error } = await supabase
        .from('need_responses')
        .insert({
          need_id: params.needId,
          seller_id: params.sellerId,
          offer_price: params.offerPrice,
          message: params.message,
        })
        .select('*, seller:profiles(*)')
        .single();

      if (error || !data) throw new Error(`Failed to send offer: ${error?.message || 'unknown error'}`);
      return data as NeedResponse;
    }

    // ---- Mock/demo path ----
    const seller = MOCK_USERS[params.sellerId || 'user-1'];
    const response: NeedResponse = {
      id: `nr-${Date.now()}`,
      need_id: params.needId,
      seller_id: seller.id,
      offer_price: params.offerPrice,
      message: params.message,
      created_at: new Date().toISOString(),
      seller: seller,
    };

    const targetNeed = dynamicNeeds.find((n) => n.id === params.needId);
    if (targetNeed) {
      targetNeed.responses_count = (targetNeed.responses_count || 0) + 1;
    }

    dynamicResponses = [response, ...dynamicResponses];
    return response;
  },
};
