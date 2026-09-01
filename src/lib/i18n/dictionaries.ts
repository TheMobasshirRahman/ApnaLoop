// ==============================================================================
// Localization Dictionaries (English & Hindi)
// ==============================================================================

export type Language = 'en' | 'hi';

export const DICTIONARY = {
  en: {
    // Brand & Header
    brand_name: 'ApnaLoop',
    tagline: 'Buy. Sell. Exchange. Auction. Locally.',
    search_placeholder: 'Search products, books, gadgets nearby...',
    select_location: 'Location',
    within_radius: 'Within',
    post_item: '+ Post Listing',
    need_board: 'Need Board',
    live_auctions: 'Auctions',
    exchanges: 'Exchanges',
    messages: 'Messages',
    login: 'Log In',
    signup: 'Sign Up',
    logout: 'Log Out',
    my_profile: 'My Profile',
    my_listings: 'My Listings',
    my_auctions: 'My Auctions',
    favorites: 'Favorites',
    admin_portal: 'Moderation',

    // Hero & Discovery
    hero_title: 'Your Neighborhood Circular Marketplace',
    hero_subtitle: 'Discover, buy, sell, exchange, and auction items with people right around you in Greater Noida & Noida.',
    browse_by_category: 'Browse Categories',
    popular_near_you: 'Popular Near You',
    live_auctions_now: '🔥 Live Blitz Auctions',
    exchange_hub: '🔄 Barter & Swap Hub',
    need_board_title: '🔍 "I Need" Community Board',
    need_board_subtitle: 'See what your neighbors are looking for and make an offer',
    post_need_btn: 'Post What You Need',
    view_all: 'View All',
    no_items_found: 'No items found matching your filters.',
    distance_badge: 'away',

    // Listing Modes & Badges
    type_sell: 'Direct Buy',
    type_exchange: 'Barter / Exchange',
    type_auction: 'Live Auction',
    type_need: 'Looking to Buy',
    
    // Conditions
    cond_new: 'Brand New',
    cond_like_new: 'Like New (Mint)',
    cond_used_good: 'Gently Used (Good)',
    cond_used_fair: 'Fair (Functional)',
    cond_refurbished: 'Refurbished',

    // Exchange specifics
    i_have: 'I HAVE',
    i_want: 'I WANT IN EXCHANGE',
    propose_exchange: 'Propose Swap',
    exchange_match: 'Exchange Match',

    // Auction specifics
    starting_bid: 'Starting Bid',
    current_bid: 'Current Highest Bid',
    min_increment: 'Min Increment',
    bids_placed: 'bids placed',
    time_left: 'Time Left',
    place_bid: 'Place Bid',
    bid_now: 'Bid Now',
    auction_ended: 'Auction Ended',
    winner: 'Winner',
    enter_bid_amount: 'Enter amount (₹)',

    // Product Detail
    posted_by: 'Posted by',
    verified_student: 'Verified Student / Resident',
    chat_with_seller: 'Chat with Seller',
    buy_now: 'Make Cash Offer',
    report_listing: 'Report this listing',
    share: 'Share',
    seller_rating: 'Rating',
    approx_location: 'Approximate Location',
    meetup_safety_tip: 'Always meet in public daytime areas (e.g. college campus, market) for safety.',

    // Create Listing Form
    create_listing_title: 'Create New Neighborhood Listing',
    step_choose_type: '1. What would you like to do?',
    step_details: '2. Item Details',
    step_pricing_swap: '3. Price & Terms',
    step_location: '4. Location & Photos',
    title_label: 'Listing Title',
    title_hint: 'e.g., Hero Sprint 26T Cycle, Mechanical Keyboard, Engineering Textbooks',
    description_label: 'Description & Condition',
    category_label: 'Category',
    select_category: 'Select a category',
    condition_label: 'Item Condition',
    price_label: 'Price (₹)',
    negotiable_label: 'Price is negotiable',
    has_item_label: 'What item are you offering?',
    wants_item_label: 'What specific item or category do you want in exchange?',
    auction_start_price: 'Auction Starting Price (₹)',
    auction_duration: 'Auction Duration',
    duration_30m: '30 Minutes (Blitz)',
    duration_2h: '2 Hours',
    duration_6h: '6 Hours',
    duration_24h: '24 Hours',
    duration_48h: '48 Hours',
    upload_photos: 'Upload Photos (Up to 5)',
    submit_listing: 'Publish Listing',

    // Need Board Form
    create_need_title: 'Post a Community Need',
    need_title_label: 'What are you looking for?',
    need_budget_label: 'Max Budget (₹ - Optional)',
    need_desc_label: 'Specifications, model, or details',
    need_radius_label: 'Search Radius',
    submit_need: 'Post to Need Board',
    respond_to_need: 'I have this item',

    // Chat
    type_message_placeholder: 'Type a message to your neighbor...',
    send: 'Send',
    no_conversations: 'No messages yet. Start a chat from any listing!',
    about_item: 'Inquiring about',

    // Common Buttons & Messages
    cancel: 'Cancel',
    save: 'Save',
    loading: 'Loading...',
    success: 'Success!',
    error: 'Something went wrong. Please try again.',
    done_label: 'Done',

    // Trust: Reporting (report_listing key already exists above, under Product Detail)
    report_signin_required: 'Please sign in to submit a report.',
    report_failed: 'Failed to submit report. Please try again.',
    report_modal_title: 'Report this conversation',
    report_success_title: 'Report submitted',
    report_success: "Our moderation team will review it shortly.",
    report_reason_label: 'Reason',
    report_details_label: 'Additional details (optional)',
    report_details_placeholder: 'Describe what happened...',
    report_submit: 'Submit Report',

    // Trust: Blocking
    block_user: 'Block',
    unblock_user: 'Unblock',

    // Trust: Reviews
    review_failed: 'Failed to submit review. Please try again.',
    review_modal_title: 'Leave a Review',
    review_success_title: 'Review submitted!',
    review_reviewing_prefix: 'Reviewing',
    review_rating_label: 'Rating',
    review_comment_label: 'Comment (optional)',
    review_comment_placeholder: 'How was your experience?',
    review_submit: 'Submit Review',
    leave_review_cta: 'Leave a Review',

    // Trust: Mark listing completed
    mark_completed_cta: 'Mark as Sold / Completed',
    mark_completed_title: 'Mark Listing Completed',
    mark_completed_description: 'Select who you completed this transaction with. This lets them leave you a review.',
    mark_completed_pick_buyer: 'Please select a buyer.',
    mark_completed_failed: 'Failed to mark listing completed.',
    mark_completed_success: 'Listing marked as completed!',
    mark_completed_no_candidates: "No one has messaged you about this listing yet. Chat with the buyer first, then come back here.",
    mark_completed_submit: 'Confirm Completion',

    // Trust: Phone verification
    phone_verified_badge: 'Phone Verified',

    // Notifications
    notifications_title: 'Notifications',
    notifications_mark_all_read: 'Mark all read',
    notifications_empty: "You're all caught up.",

    // Home — noticeboard redesign copy
    home_location_pill: 'Greater Noida & Noida',
    home_hero_title: 'Buy, sell, swap, and bid — with your neighbours',
    home_hero_subtitle: 'Everything here is a few kilometres from you. See how far and how fast someone replies before you say hello.',
    home_radius_label: 'Show me what’s within',
    home_cta_post: 'Post your item',
    home_cta_auctions: 'See live auctions',
    home_cta_exchange: 'Browse swaps',
    home_cta_needs: 'See requests',
    home_trust_line: 'Verified locals. Your exact address stays private.',
    home_categories_title: 'Browse by category',
    home_auctions_title: 'Live auctions',
    home_auctions_subtitle: 'Bidding closes fast — check the clock before you commit.',
    home_exchange_title: 'Swap without spending',
    home_exchange_subtitle: 'Trade something you have for something you want.',
    home_needs_title: 'Neighbours are asking for…',
    home_needs_subtitle: 'Reply if you’ve got what they need.',
    home_needs_cta: 'Post a request',
    home_nearby_title: 'Near you',
    home_nearby_subtitle: 'Ready for pickup nearby',
    home_empty_title: 'Nothing posted here yet',
    home_empty_subtitle: 'Be the first — it takes about a minute.',
    home_empty_cta: 'Post your item',
  },

  hi: {
    // Brand & Header
    brand_name: 'अपनालूप',
    tagline: 'खरीदें। बेचें। बदलें। नीलामी करें। अपने आस-पास।',
    search_placeholder: 'आस-पास के उत्पाद, किताबें, गैजेट्स खोजें...',
    select_location: 'स्थान',
    within_radius: 'दूरी',
    post_item: '+ विज्ञापन डालें',
    need_board: 'ज़रूरत बोर्ड',
    live_auctions: 'नीलामी',
    exchanges: 'अदला-बदली',
    messages: 'संदेश',
    login: 'लॉग इन',
    signup: 'साइन अप',
    logout: 'लॉग आउट',
    my_profile: 'मेरी प्रोफ़ाइल',
    my_listings: 'मेरे विज्ञापन',
    my_auctions: 'मेरी नीलामी',
    favorites: 'पसंदीदा',
    admin_portal: 'मॉडरेशन',

    // Hero & Discovery
    hero_title: 'आपके पड़ोस का लोकल बाज़ार',
    hero_subtitle: 'ग्रेटर नोएडा और नोएडा में अपने आस-पास के लोगों से सामान खरीदें, बेचें, बदलें और नीलामी करें।',
    browse_by_category: 'श्रेणियां देखें',
    popular_near_you: 'आपके आस-पास लोकप्रिय',
    live_auctions_now: '🔥 लाइव नीलामियां',
    exchange_hub: '🔄 सामान की अदला-बदली',
    need_board_title: '🔍 "मुझे चाहिए" बोर्ड',
    need_board_subtitle: 'देखें पड़ोसियों को क्या चाहिए और सीधे ऑफर भेजें',
    post_need_btn: 'अपनी ज़रूरत पोस्ट करें',
    view_all: 'सभी देखें',
    no_items_found: 'आपके चुने गए फ़िल्टर के अनुसार कोई आइटम नहीं मिला।',
    distance_badge: 'दूर',

    // Listing Modes & Badges
    type_sell: 'सीधी बिक्री',
    type_exchange: 'अदला-बदली (एक्सचेंज)',
    type_auction: 'लाइव नीलामी',
    type_need: 'खरीदना चाहते हैं',
    
    // Conditions
    cond_new: 'बिल्कुल नया',
    cond_like_new: 'नए जैसा',
    cond_used_good: 'इस्तेमाल किया हुआ (अच्छी स्थिति)',
    cond_used_fair: 'कामकाजी स्थिति',
    cond_refurbished: 'नवीनीकृत',

    // Exchange specifics
    i_have: 'मेरे पास है',
    i_want: 'बदले में चाहिए',
    propose_exchange: 'अदला-बदली का प्रस्ताव भेजें',
    exchange_match: 'एक्सचेंज मैच',

    // Auction specifics
    starting_bid: 'शुरुआती बोली',
    current_bid: 'वर्तमान उच्चतम बोली',
    min_increment: 'न्यूनतम बढ़त',
    bids_placed: 'बोलियां लगीं',
    time_left: 'बचा हुआ समय',
    place_bid: 'बोली लगाएं',
    bid_now: 'अभी बोली लगाएं',
    auction_ended: 'नीलामी समाप्त',
    winner: 'विजेता',
    enter_bid_amount: 'रकम दर्ज करें (₹)',

    // Product Detail
    posted_by: 'विक्रेता',
    verified_student: 'सत्यापित छात्र / निवासी',
    chat_with_seller: 'विक्रेता से चैट करें',
    buy_now: 'ऑफर दें / खरीदें',
    report_listing: 'इस विज्ञापन की शिकायत करें',
    share: 'शेयर करें',
    seller_rating: 'रेटिंग',
    approx_location: 'अनुमानित स्थान',
    meetup_safety_tip: 'सुरक्षा के लिए हमेशा दिन में किसी सार्वजनिक स्थान (जैसे कॉलेज या बाज़ार) पर ही मिलें।',

    // Create Listing Form
    create_listing_title: 'नया लोकल विज्ञापन बनाएं',
    step_choose_type: '1. आप क्या करना चाहते हैं?',
    step_details: '2. सामान का विवरण',
    step_pricing_swap: '3. मूल्य और शर्तें',
    step_location: '4. स्थान और फ़ोटो',
    title_label: 'विज्ञापन शीर्षक',
    title_hint: 'उदा. हीरो साइकिल, मैकेनिकल कीबोर्ड, इंजीनियरिंग बुक्स',
    description_label: 'विवरण और स्थिति',
    category_label: 'श्रेणी',
    select_category: 'श्रेणी चुनें',
    condition_label: 'सामान की स्थिति',
    price_label: 'कीमत (₹)',
    negotiable_label: 'मोलभाव संभव है',
    has_item_label: 'आपके पास क्या सामान है?',
    wants_item_label: 'बदले में आप क्या सामान चाहते हैं?',
    auction_start_price: 'नीलामी की शुरुआती कीमत (₹)',
    auction_duration: 'नीलामी की अवधि',
    duration_30m: '30 मिनट (ब्लिट्ज़)',
    duration_2h: '2 घंटे',
    duration_6h: '6 घंटे',
    duration_24h: '24 घंटे',
    duration_48h: '48 घंटे',
    upload_photos: 'फ़ोटो अपलोड करें (अधिकतम 5)',
    submit_listing: 'विज्ञापन प्रकाशित करें',

    // Need Board Form
    create_need_title: 'अपनी ज़रूरत पोस्ट करें',
    need_title_label: 'आपको क्या चाहिए?',
    need_budget_label: 'अधिकतम बजट (₹ - वैकल्पिक)',
    need_desc_label: 'सामान का विवरण या मॉडल',
    need_radius_label: 'खोज का दायरा',
    submit_need: 'ज़रूरत बोर्ड पर डालें',
    respond_to_need: 'मेरे पास यह सामान है',

    // Chat
    type_message_placeholder: 'अपने पड़ोसी को संदेश भेजें...',
    send: 'भेजें',
    no_conversations: 'अभी कोई संदेश नहीं है। किसी भी विज्ञापन से बातचीत शुरू करें!',
    about_item: 'सामान के बारे में पूछताछ',

    // Common Buttons & Messages
    cancel: 'रद्द करें',
    save: 'सहेजें',
    loading: 'लोड हो रहा है...',
    success: 'सफल!',
    error: 'कुछ गड़बड़ हुई। कृपया पुनः प्रयास करें।',
    done_label: 'हो गया',

    // Trust: Reporting (report_listing key already exists above, under Product Detail)
    report_signin_required: 'शिकायत दर्ज करने के लिए कृपया लॉग इन करें।',
    report_failed: 'शिकायत जमा करने में विफल। कृपया पुनः प्रयास करें।',
    report_modal_title: 'इस बातचीत की शिकायत करें',
    report_success_title: 'शिकायत दर्ज हो गई',
    report_success: 'हमारी टीम जल्द ही इसकी समीक्षा करेगी।',
    report_reason_label: 'कारण',
    report_details_label: 'अतिरिक्त विवरण (वैकल्पिक)',
    report_details_placeholder: 'क्या हुआ बताएं...',
    report_submit: 'शिकायत भेजें',

    // Trust: Blocking
    block_user: 'ब्लॉक करें',
    unblock_user: 'अनब्लॉक करें',

    // Trust: Reviews
    review_failed: 'समीक्षा जमा करने में विफल। कृपया पुनः प्रयास करें।',
    review_modal_title: 'समीक्षा लिखें',
    review_success_title: 'समीक्षा जमा हो गई!',
    review_reviewing_prefix: 'समीक्षा कर रहे हैं',
    review_rating_label: 'रेटिंग',
    review_comment_label: 'टिप्पणी (वैकल्पिक)',
    review_comment_placeholder: 'आपका अनुभव कैसा रहा?',
    review_submit: 'समीक्षा जमा करें',
    leave_review_cta: 'समीक्षा लिखें',

    // Trust: Mark listing completed
    mark_completed_cta: 'बिका हुआ / पूर्ण के रूप में चिह्नित करें',
    mark_completed_title: 'विज्ञापन पूर्ण के रूप में चिह्नित करें',
    mark_completed_description: 'चुनें कि आपने यह लेन-देन किसके साथ पूरा किया। इससे वे आपको समीक्षा दे सकेंगे।',
    mark_completed_pick_buyer: 'कृपया एक खरीदार चुनें।',
    mark_completed_failed: 'विज्ञापन को पूर्ण चिह्नित करने में विफल।',
    mark_completed_success: 'विज्ञापन पूर्ण के रूप में चिह्नित हो गया!',
    mark_completed_no_candidates: 'अभी तक किसी ने इस विज्ञापन के बारे में आपसे संदेश नहीं भेजा है। पहले खरीदार से बात करें, फिर यहां वापस आएं।',
    mark_completed_submit: 'पूर्णता की पुष्टि करें',

    // Trust: Phone verification
    phone_verified_badge: 'फ़ोन सत्यापित',

    // Notifications
    notifications_title: 'सूचनाएं',
    notifications_mark_all_read: 'सभी को पढ़ा हुआ चिह्नित करें',
    notifications_empty: 'आप पूरी तरह अप-टू-डेट हैं।',

    // Home — noticeboard redesign copy (native Hindi, not a literal translation)
    home_location_pill: 'ग्रेटर नोएडा और नोएडा',
    home_hero_title: 'अपने पड़ोसियों के साथ खरीदें, बेचें, बदलें और बोली लगाएं',
    home_hero_subtitle: 'यहाँ सब कुछ आपसे बस कुछ किलोमीटर दूर है। हैलो कहने से पहले देख लें कितनी दूर है और जवाब कितनी जल्दी मिलता है।',
    home_radius_label: 'इतनी दूरी में दिखाएं',
    home_cta_post: 'अपना सामान पोस्ट करें',
    home_cta_auctions: 'लाइव नीलामी देखें',
    home_cta_exchange: 'अदला-बदली देखें',
    home_cta_needs: 'ज़रूरतें देखें',
    home_trust_line: 'सत्यापित पड़ोसी। आपका पता हमेशा निजी रहता है।',
    home_categories_title: 'श्रेणी के अनुसार देखें',
    home_auctions_title: 'लाइव नीलामी',
    home_auctions_subtitle: 'बोली जल्दी बंद होती है — प्रतिबद्ध होने से पहले घड़ी देख लें।',
    home_exchange_title: 'बिना पैसे खर्च किए अदला-बदली',
    home_exchange_subtitle: 'जो आपके पास है उसे बदलें, उस चीज़ से जो आप चाहते हैं।',
    home_needs_title: 'पड़ोसी ये ढूंढ रहे हैं…',
    home_needs_subtitle: 'अगर आपके पास है तो जवाब दें।',
    home_needs_cta: 'ज़रूरत पोस्ट करें',
    home_nearby_title: 'आपके पास',
    home_nearby_subtitle: 'पास में लेने के लिए तैयार',
    home_empty_title: 'यहाँ अभी तक कुछ पोस्ट नहीं हुआ',
    home_empty_subtitle: 'सबसे पहले आप बनें — बस एक मिनट लगता है।',
    home_empty_cta: 'अपना सामान पोस्ट करें',
  },
} as const;

export type TranslationKey = keyof typeof DICTIONARY['en'];
