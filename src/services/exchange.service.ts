import { ExchangeRequest, Listing } from '@/types/marketplace';
import { ListingsService } from './listings.service';
import { MOCK_USERS } from '@/lib/mockData';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';

let dynamicExchangeRequests: ExchangeRequest[] = [];

const EXCHANGE_SELECT = '*, listing:listings!exchange_requests_listing_id_fkey(*, images:listing_images(*)), requester:profiles(*)';

export const ExchangeService = {
  async getExchangeListings(userCoords?: { latitude: number; longitude: number }): Promise<Listing[]> {
    return ListingsService.getListings({
      listingType: 'EXCHANGE',
      userCoords,
    });
  },

  async submitProposal(params: {
    listingId: string;
    offeredItemDescription: string;
    offeredListingId?: string;
    requesterId?: string;
  }): Promise<ExchangeRequest> {
    if (isSupabaseConfigured()) {
      if (!params.requesterId) throw new Error('You must be signed in to propose a swap.');
      const supabase = createClient();

      const { data, error } = await supabase
        .from('exchange_requests')
        .insert({
          listing_id: params.listingId,
          requester_id: params.requesterId,
          offered_listing_id: params.offeredListingId,
          offered_item_description: params.offeredItemDescription,
        })
        .select(EXCHANGE_SELECT)
        .single();

      if (error || !data) throw new Error(`Failed to send swap proposal: ${error?.message || 'unknown error'}`);
      return data as ExchangeRequest;
    }

    // ---- Mock/demo path ----
    const requester = MOCK_USERS[params.requesterId || 'user-1'];
    const listing = await ListingsService.getListingById(params.listingId);

    const newRequest: ExchangeRequest = {
      id: `ex-${Date.now()}`,
      listing_id: params.listingId,
      requester_id: requester.id,
      offered_listing_id: params.offeredListingId,
      offered_item_description: params.offeredItemDescription,
      status: 'PENDING',
      requester_confirmed: false,
      owner_confirmed: false,
      created_at: new Date().toISOString(),
      listing: listing || undefined,
      requester: requester,
    };

    dynamicExchangeRequests = [newRequest, ...dynamicExchangeRequests];
    return newRequest;
  },

  async getProposalsForUser(userId = 'user-1'): Promise<ExchangeRequest[]> {
    if (isSupabaseConfigured()) {
      const supabase = createClient();
      // No client-side filter needed: the RLS policy on exchange_requests
      // already scopes visible rows to "requester_id = auth.uid() OR the
      // caller owns the referenced listing", which is exactly this function's
      // contract — the `userId` param is kept only for mock-mode parity.
      const { data, error } = await supabase
        .from('exchange_requests')
        .select(EXCHANGE_SELECT)
        .order('created_at', { ascending: false });

      if (error) throw new Error(`Failed to load exchange proposals: ${error.message}`);
      return (data as ExchangeRequest[]) || [];
    }

    return dynamicExchangeRequests.filter((r) => r.requester_id === userId || r.listing?.seller_id === userId);
  },
};
