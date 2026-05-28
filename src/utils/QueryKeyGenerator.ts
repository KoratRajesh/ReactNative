import type { ChatRoom } from '@types';

const QueryKeyGenerator = {
  // Chat data
  CSChatRoomId: () => ['chatMeta', 'customerSupport'],
  PokeProfiles: () => ['poke-profiles'],
  ChatRoom: (roomId: ChatRoom['chatRoomId']) => ['chatRoom', roomId],
  ChatRoomsV2: () => ['chatRooms', 'v2'],
  CsChatRoom: () => ['cs', 'chatRoom', 'support'],
  NotificationCenterTopics: () => ['notification', 'center', 'topics'],
  CommunityMessageReactions: (chatroomId, messageId) => [
    'community',
    'reactions',
    chatroomId,
    messageId,
  ],
  ReactionSheet: () => ['reaction', 'sheet'],
  AllChatRoomList: () => ['chatRoom', 'list'],
  ChatRoomList: (
    listType: 'archived' | 'matchesAndOutreach' | 'friends' | 'deleted',
    roomType: 'empty' | 'nonEmpty' | 'both'
  ) => ['chatRoom', 'list', listType, roomType],
  AllChatMessages: () => ['chatMessages'],
  CSChatMessages: (chatRoomId: ChatRoom['chatRoomId']) => [
    'chatMessages',
    'customerSupport',
    chatRoomId,
  ],
  ChatMessages: (chatRoomId: ChatRoom['chatRoomId']) => [
    'chatMessages',
    chatRoomId,
  ],
  CommunityChatMessages: (chatroomId: string) => [
    'Community',
    'ChatMessages',
    chatroomId,
  ],
  PopulateChatInput: () => ['populate', 'chat', 'input'],
  ChatAssistant: () => ['chat', 'assistant'],
  AIChatMessages: (chatRoomId: string, conversationId: string) => [
    'aiChatMessages',
    chatRoomId,
    conversationId,
  ],
  GenieLanguagePreferences: () => ['genie-language-preferences'],
  GenieChatMessages: (chatRoomId: string) => ['genieChatMessages', chatRoomId],
  GenieLanguage: () => ['genie', 'language'],
  AIFlirtData: (chatroomId: string, sessionId: string) => [
    'ai',
    'flirt',
    'data',
    chatroomId,
    sessionId,
  ],
  AIAssistantMessages: (chatroomId: string, sessionId: string) => [
    'ai',
    'assistant',
    'messages',
    chatroomId,
    sessionId,
  ],

  AIBotData: () => ['ai', 'bot', 'data'],
  AIBotV2Personas: () => ['ai', 'bot', 'v2', 'personas'],
  AIBotV2Suggestions: () => ['ai', 'bot', 'v2', 'suggestions'],
  AIBotV2ChatMessages: (chatroomId: string) => [
    'ai',
    'bot',
    'v2',
    'chatMessages',
    chatroomId,
  ],
  AIPrompts: () => ['ai', 'prompts'],
  ChatUnreadData: () => ['chat', 'unread'],

  // User data
  AllUsers: () => ['users'],
  MatchUsers: () => ['users', 'match'],
  SchmoozedYouMatches: () => ['match', 'schmoozedYou'],
  SchmoozedYouBucketedMatches: (filterKey?: string) =>
    ['match', 'schmoozedYou', 'bucketed', filterKey].filter(Boolean),
  SchmoozedYouSingleMatch: (otherUserId: number) => [
    'match',
    'schmoozedYou',
    otherUserId,
  ],
  SchmoozedYouLocalData: () => ['match', 'schmoozedYou', 'localData'],
  ScmYouMatches: () => ['match', 'scmYou'],
  PendingMatches: () => ['match', 'pending'],
  TwoXMemePendingMatches: () => ['twoXMeme', 'pending', 'match'],
  OtherUser: (userId: number) => ['users', userId],
  SelfUser: () => ['users', 'self'],
  SelfUserMemeSeeds: () => ['users', 'self', 'seeds'],
  SelfUserMemeSeedsV2: () => ['users', 'self', 'seeds', 'v2'],
  BehaviourScore: () => ['users', 'behaviour', 'score'],
  BookmarkData: () => ['bookmark', 'users'],
  VerificationPose: () => ['verification', 'pose'],
  RekogSessionId: () => ['rekog', 'session-id'],
  RekogResults: () => ['rekog', 'results'],
  InstagramMedia: () => ['instagram', 'media'],
  ContactSuggestions: () => ['contact', 'suggestions'],

  OfferLimits: () => ['offer', 'limits'],

  AlbumMedia: (albumName: string) => ['album', 'media', albumName],
  // User profile data sources
  ArtistSearch: (searchTerm: string) => ['profile', 'artistList', searchTerm],
  ArtistSearchToken: () => ['profile', 'artistToken'],
  MediaSearch: (searchTerm: string) => ['profile', 'mediaList', searchTerm],
  LanguageSearch: (searchTerm: string) => [
    'profile',
    'languagesList',
    searchTerm,
  ],
  HometownSearch: (searchTerm: string) => [
    'profile',
    'hometownList',
    searchTerm,
  ],
  SearchCity: (searchTerm: string) => ['profile', 'cityList', searchTerm],
  UniversitySearch: (searchTerm: string) => [
    'profile',
    'universityList',
    searchTerm,
  ],
  RecentlySharedUsers: () => ['recently', 'shared', 'users'],
  OPStatus: () => ['profile', 'opStatus'],

  // Meme data
  AllMemes: () => ['memes'],
  SwipeableMemes: () => ['memes', 'swipeable'],
  InviteSwipeableMemes: () => ['invite', 'memes', 'swipeable'],
  InviteSwipeResult: () => ['invite', 'swipe', 'result'],
  ShareShortCode: () => ['invite', 'share', 'shortcode'],
  // Metadata
  AppAvailabilityStatus: () => ['meta', 'availabilityStatus'],
  CountryCode: () => ['meta', 'countryCode'],
  MatchEquation: () => ['meta', 'matchEquation'],
  ForceUpdate: () => ['meta', 'forceUpdate'],
  NoAuthForceUpdate: () => ['meta', 'forceUpdate', 'noAuth'],
  // Misc
  ContactList: () => ['misc', 'contactList'],
  LocalComplimentData: () => ['misc', 'compliment', 'local'],
  LocalPremiumInterventionData: () => ['misc', 'premium', 'nudge', 'local'],
  InitData: () => ['misc', 'init'],
  PublicInitData: () => ['misc', 'init', 'public'],
  AppAssetsData: () => ['misc', 'app-assets'],
  ReportReasonsData: () => ['misc', 'report-reasons'],
  LinkPreviewMeta: (messageId) => ['link-preview', 'meta', messageId],
  MemeTaggingData: () => ['misc', 'memeTaggingData'],
  ContactSearch: (searchTerm: string) => ['misc', 'contactList', searchTerm],
  Intervention: () => ['intervention'],
  TimeTracker: () => ['timeTracker'],
  WidgetData: () => ['widget data'],
  ReactedMatchesCache: () => ['reacted matches data'],
  SchmoozedYouCache: () => ['schmoozed you data'],
  AIPromptCache: () => ['ai', 'prompt', 'cache'],
  PhotoGallery: () => ['photo', 'gallery'],
  MemeVideoPlay: () => ['meme', 'video', 'play'],
  CrushList: () => ['crush', 'list'],
  MatchProfileSchmoozed: () => ['match', 'profile', 'schmoozed'],
  FirstInsightGenerated: () => ['first', 'insight', 'generated'],

  NotificationChannels: () => ['notification', 'channels'],
  IOSNotificationChannels: () => ['notification', 'ios', 'channels'],

  // UGC
  UgcTags: () => ['ugc', 'tags'],
  AllUgcTags: () => ['ugc', 'tags', 'all'],
  UgcProfile: () => ['ugc', 'profile'],
  UgcTagsSearch: (searchTerm: string) => [
    'ugc',
    'searchTags',
    'new_ugc',
    searchTerm,
  ],
  MyMemes: (publishSection: number) => ['ugc', 'memes', publishSection],
  MatchMemes: (id) => ['ugc', 'memes', 'match', id],

  // Products
  AllProducts: () => ['products', 'all'],
  // AllDiscountedProducts: () => ['products', 'all', 'discounted'],
  AvailableItems: () => ['products', 'available', 'purchased'],
  AIConsumedProducts: () => ['products', 'ai', 'consumed'],
  FlowProducts: (flowName: string) => ['products', 'flow', flowName],
  AllFlowProducts: () => ['all', 'flow', 'products'],
  OffersItems: (flowName: string) => ['products', 'flow', flowName],

  // Referral
  ReferralCard: () => ['referral', 'card'],

  //spotify
  SpotifyTopArtists: () => ['spotify', 'topArtists'],

  //instagram
  InstagramToken: () => ['instagram', 'token'],
  InstagramSecret: () => ['instagram', 'secret'],

  TestErrorCode: () => ['Test', 'Error', 'Code'],
  ErrorCodeActions: () => ['Error', 'Code', 'Actions'],
  AvailableCommunities: () => ['Available', 'Communities'],
  HandleNameSuggestions: () => ['Handle', 'Name', 'Suggestions'],
  HandleNameAvailability: (handle) => [
    'Handle',
    'Name',
    'Availability',
    handle,
  ],
  CommunityNotifications: () => ['Community', 'Notifications'],
  CommunityInfo: () => ['Community', 'Info'],
  JoinedCommunities: () => ['Joined', 'Communities'],
  NotificationCenter: (topics: string) => ['Notification', 'Center', topics],
  SyFilters: () => ['sy', 'filters'],

  CsFaqs: () => ['customer-support', 'faqs'],
  CreateTicketLocalCache: () => [
    'customer-support',
    'createTicket',
    'localCache',
  ],
  CsFaqsSearch: (query: string) => ['customer-support', 'faqs', query],
  BingelistData: () => ['bingelist', 'data'],
  SchmoozedYouFilterField: () => ['schmoozed-you', 'filter', 'field'],
  MemeInsightsData: (
    insightsType?: 'RELATABLE' | 'ALL' | 'NOT_REACTED',
    fromMatchmaker?: boolean
  ) =>
    insightsType !== undefined || fromMatchmaker !== undefined
      ? (['memeInsights', insightsType ?? 'ALL', fromMatchmaker] as const)
      : (['memeInsights'] as const),
  MyProfileMemeInsights: () => ['meme', 'my-profile', 'insights'],
  InsightSnackbar: () => ['insight', 'snackbar'],
  UgcFcLeaderboard: () => ['ugc', 'fc', 'leaderboard'],
  ShowMatchFeedback: () => ['show', 'match', 'feedback'],
  NavigationState: () => ['navigation', 'state'],
  AICompliment: (otherUserId: number) => ['ai', 'compliment', otherUserId],
  PokeAICompliment: (otherUserId: number) => [
    'ai',
    'compliment',
    'poke',
    otherUserId,
  ],
  AIComplimentData: (otherUserId: number) => [
    'ai-compliment-data',
    otherUserId,
  ],
  ShortcutPendingMatches: () => ['shortcut', 'match', 'pending'],
  ShortcutConfigInfo: () => ['shortcut', 'config', 'info'],
  AIComplimentFooter: (otherUserId: number) => ['ai', 'footer', otherUserId],
  ProfileBoost: () => ['profile', 'boost'],
  OneDayOffer: () => ['one', 'day', 'offer'],
  SessionLevelInfo: () => ['session', 'level', 'info'],
  MatchTypeBasedChats: () => ['match', 'type', 'based', 'chats'],
  OtherUserReplyOnProfile: () => ['other', 'user', 'reply', 'profile'],
  NearbyRegion: () => ['nearby', 'region'],
  AISearchResults: (searchTerm: string) => [
    'ai',
    'search',
    'results',
    searchTerm,
  ],
  AIGlobalSearchResults: (searchTerm: string) => [
    'ai',
    'global',
    'search',
    'results',
    searchTerm,
  ],
  OracleCuratedForYou: () => ['oracle', 'curated', 'for', 'you'],
  AIGlobalSearchHistory: () => ['ai', 'global', 'search', 'history'],
  AIGlobalRevealPendingMatches: () => [
    'ai',
    'global',
    'reveal',
    'pending',
    'matches',
  ],
  PendingMatchSearchSuggestions: () => [
    'pending',
    'match',
    'search',
    'suggestions',
  ],
  DeeplinkInfo: () => ['deeplink', 'info'],
  ProfileFullData: () => ['profile', 'full', 'data'],
  DropoffOffersTrigger: () => ['dropoff', 'offers', 'trigger'],
  OpenedProfileRec: () => ['opened', 'profile', 'rec'],
  UndoSnoozeProfiles: () => ['undo', 'snooze', 'profiles'],
  ServerTimestamp: () => ['server', 'timestamp'],
  PhotoCaptions: (photoIdOrPath: string) => [
    'photo',
    'captions',
    photoIdOrPath,
  ],
  OracleRevealPendingMatches: () => ['oracle', 'reveal', 'pending', 'matches'],
  MatchMakerChatStart: (interviewType: string) => [
    'matchMaker',
    'chat',
    'start',
    interviewType,
  ],
  MatchMakerPreferences: () => ['matchMaker', 'preferences'],
  ChatFeatures: (chatRoomId: string) => ['chat', 'features', chatRoomId],
  PostMetrics: (postId: number) => ['post', 'metrics', postId],
} as const;

export default QueryKeyGenerator;
