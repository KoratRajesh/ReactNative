export type PermissionStatus =
  | 'GRANTED'
  | 'DENIED'
  | 'PROMPTED'
  | 'NOT_PROMPTED';

export interface PermissionManager {
  readonly getPermissionStatus: () => Promise<PermissionStatus>;
  readonly requestPermission: () => Promise<PermissionStatus>;
}

export interface MixpanelProperties {
  eventType: EventEnum;
  eventName: string;
  properties?: Record<string, unknown>;
}

export interface AnalyticsUserProperties {
  name?: string;
  user_id: number;
}

export enum AppsFlyerCampaignEnum {
  ExternalMemeShare = 'external_meme_share',
  BffInvite = 'invite_friends',
  ReferToWinInvite = 'refer_to_win_invite',
  ContactConnectionsInvite = 'invite_contact_connections',
  CrushInvite = 'invite_your_crush',
}

export enum EventEnum {
  GENIE_CHATROOMS_COUNT = 'GENIE_CHATROOMS_COUNT',
  GrowthBookExperimentStarted = 'GROWTHBOOK_EXPERIMENT_STARTED',
  RotateRefreshTokenFailed = 'ROTATE_REFRESH_TOKEN_FAILED',
  ApiClientDuplicateRequest = 'API_CLIENT_DUPLICATE_REQUEST',
  FcmRegisterRequest = 'FCM_REGISTER_REQUEST',
  PostLocationDataRequest = 'POST_LOCATION_DATA_REQUEST',
  NoUpdateAvailable = 'NO_UPDATE_AVAILABLE',
  GotInvalidToken = 'GOT_INVALID_TOKEN',
  ApiFailed = 'API_FAILED',
  FailedToFetchAlbumItems = 'FAILED_TO_FETCH_ALBUM_ITEMS',
  AIPromptFeedback = 'AI Prompt Feedback',
  AICompliment = 'AI Compliment',
  Purchase = 'Purchase',
  // app
  AppOpen = 'App Open',

  // force update
  ForceUpdate = 'Force Update',

  //chat
  Chatroom = 'Chatroom',
  ChatroomPOVV2Expanded = 'Chatroom POV V2 Expanded',
  ChatsScreen = 'Chats Screen',
  ChatsScreenV2 = 'Chats Screen V2',
  ChatsScreenFriends = 'Chats Screen : Friends',
  CompleteProfilePrompt = 'Complete Profile Prompt',
  ChatsArchivedScreen = 'Chats Archived Screen',

  StepOnboarding = 'Step Onboarding',
  Onboarding = 'Onboarding',
  OnboardingBio = 'Onboarding Bio',

  EmailSecurity = 'Email Security',
  SendGenieFeeedback = 'Send Genie Feeedback',
  // edit profile

  HiddenProfileBlocker = 'Hidden Profile Blocker',
  EditProfile = 'Edit Profile',
  EditProfileGender = 'Edit Profile - Gender',
  EditProfilePronouns = 'Edit Profile - Pronouns',
  EditProfilePictures = 'Edit Profile - Pictures',
  EditProfileWork = 'Edit Profile - Work',
  EditProfileCollege = 'Edit Profile - College',
  EditProfilePrompt = 'Edit Profile - Prompt',
  EditProfileBio = 'Edit Profile - Bio',
  EditProfilePlaylist = 'Edit Profile - Playlist',
  EditProfileBingelist = 'Edit Profile - Bingelist',
  EditProfileName = 'Edit Profile - Name',
  EditProfileIncognito = 'Edit Profile Incognito',
  CustomerSupport = 'Customer Support-v2',
  VerifyProfileNudge = 'Verify Profile Nudge',

  //login flow
  LoginScreen = 'Login Screen',
  OTPScreen = 'OTP Screen',
  Login = 'Login',

  // match rec
  MatchRecCard = 'Match Rec Card V4',
  MatchSuccessScreen = 'Match Success Screen',
  ThreeTimesVisitModal = '3 times visit modal',

  //Match Widget
  MatchWidget = 'Match Widget',
  POV = 'POV',
  POV2 = 'POV2',
  POV2Preview = 'POV2 preview',
  FabNew = 'FAB new',
  // MultipleAccountBlocker
  MultipleAccountBlocker = 'Multiple Account Blocker',

  // Invite your Crush Screen
  InviteYourCrushScreen = 'Invite Your Crush Screen',
  InviteCrushPopup = 'Invite Crush Popup',

  // Compliment
  ComplimentMonetizationNudge = 'Compliment Monetization Nudge',

  // FTUE
  MatchFtue = 'Match FTUE',
  MemeFtue = 'Meme FTUE',

  // onboarding
  OnboardingBasicDetails = 'Onboarding Basic Details',
  OnboardingOccupation = 'Onboarding Occupation',
  OnboardingPhotos = 'Onboarding photos',
  OnboardingPhotoRejected = 'Onboarding photo rejected',
  OnboardingBingelist = 'Onboarding bingelist',
  OnboardingPlaylist = 'Onboarding Playlist',
  OnboardingPreferences = 'Onboarding Preferences',
  OnboardingMemeVibe = 'Onboarding Meme Vibe',
  OnboardingNotification = 'Onboarding Notifications',
  OnboardingPrompts = 'Onboarding Prompts',
  OnboardingSchmoozeGuide = 'Onboarding Schmooze guide',
  OnboardingWelcomeScreen = 'Onboarding Welcome screen',
  OnboardingDatingIntention = 'Onboarding Dating Intention',
  OnboardingCompleted = 'Onboarding completed',
  OnboardingPermissionsScreen = 'Onboarding Permissions Screen',
  OnboardingLocation = 'Onboarding Location',
  OnboardingLocationBlocker = 'Onboarding Location Blocker',
  OnboardingProfession = 'Onboarding Work/Study',
  OnboardingPictures = 'Onboarding Pictures',
  OnboardingDatingPreferences = 'Onboarding Dating Preferences',
  OnboardingAnimationIntro = 'Onboarding animation intro',
  Bingelist = 'Bingelist',
  OnboardingIncognito = 'Onboarding Incognito',
  NotificationCenter = 'Notification Center',

  // Incognito prompt
  IncognitoPrompt = 'Incognito Prompt',

  // SessionDetails
  SessionDetails = 'Session Details v2',

  //pre launch
  PreLaunch = 'Pre-Launch',

  // Schmoozed you sheet
  SchmoozedYouScreen = 'Schmoozed You Screen',

  // Single meme screen
  SingleMemeScreen = 'Single Meme Screen',

  //bookmark
  Bookmark = 'Bookmark',

  // relate screen
  RelateScreen = 'Relate Screen',

  //share
  ShareBottomSheet = 'Share Bottom Sheet',
  ShareContactsBottomSheet = 'Share Contacts Bottom Sheet',

  // bottom navigation
  BottomNavigation = 'Bottom Navigation',

  // Invite friends
  InviteFriendsShareLinkBottomSheet = 'Invite Friends Share Link Bottom Sheet',
  InviteFriendsPopup = 'Invite Friends Popup',
  InviteConnectionsBottomSheet = 'Invite Connections Bottom Sheet',

  // ugc
  UGC = 'UGC',
  UGCWidget = 'UGC widget',
  UGCPopUp = 'UGC Popup',
  UGCCreatorHandle = 'UGC creator handle',
  UGCExpanded = 'UGC Expanded',
  UGCDeletePopup = 'UGC Delete popup',
  UGCDuplicateMeme = 'UGC Delete Meme',
  UGCMemeTagScreen = 'UGC Meme Tag Screen',
  UGCCategoryScreen = 'UGC Category Screen',
  UGCGroupScreen = 'UGC Group Screen',
  UGCRemovePopup = 'UGC Remove Popup',
  UGCMyMemeScreen = 'UGC My Meme Screen',
  FeedScreen = 'Feed Screen',
  UGCUploadErrorPopup = 'UGC Uplaod Error Popup',
  UnderageFlow = 'Underage Flow',

  UGCMemeExpanded = 'UGC Meme Expanded',
  UGCPrivacySheet = 'UGC Privacy Sheet',
  UGCFaqScreen = 'UGC FAQ Screen',
  UGCMoreOptions = 'UGC More Options',

  // Meme Bottom Sheet
  MemeBottomSheet = 'Meme Bottom Sheet',

  // Faq screen
  FaqScreen = 'FAQ Screen',

  MatchesTab = 'Matches Tab V3',
  // profile

  MyProfileScreen = 'My Profile Screen',
  VerificationScreen = 'Verification Screen V2',
  VerificationTodos = 'Verification Todos',
  VerificationDropoffPrompt = 'Verification Dropoff Prompt',
  VerificationFailedPrompt = 'Verification Failed Prompt',
  SettingsScreen = 'Settings Screen',
  PreferencesScreen = 'Preferences Screen',

  // Meme Vibe
  MemeVibe = 'Meme Vibe',

  // Monetization
  SubscriptionCancelPopupReason = 'Other Reason of Subscription Cancellation Pop Up',
  SubscriptionCancelReasonScreen = 'Subscription Cancel Reason Screen',
  SubscriptionDetailsScreen = 'Subscription Details Screen',
  PremiumScreen = 'Premium Screen',
  PaymentFailedPopup = 'Payment Failed Popup V2',
  PaymentSuccessPopup = 'Payment Success Popup V2',
  PurchaseOptionsScreen = 'Purchase Options Screen V2',

  PurchaseOfferScreen = 'Purchase Offer Screen',
  PremiumOfferScreen = 'Premium Offer Screen',
  PurchaseOfferFailedPopup = 'Purchase Offer Failed Popup',

  // Rizz center
  RizzCenter = 'Rizz Center',

  // Rating/Review Button
  AppReview = 'App Review',
  AppReviewFeedback = 'App Review Feedback',

  // Catfish Alert Popup
  CatfishAlertPopup = 'Catfish Alert Popup',

  // Interventions
  ForceVerifyProfilePrompt = 'Force Verify Profile Prompt',
  CatfishForceVerifyPrompt = 'Catfish Force Verify Prompt',
  NotificationInterventionPrompt = 'Notification Intervention Prompt',
  SchmoozedYouTooltip = 'Schmoozed You Tooltip',
  SchmoozedYouEmptyfilter = 'Schmoozed You Empty filter',
  VerifyProfilePrompt = 'Verify Profile Prompt',
  SchmoozedYouSnackbar = 'Schmoozed You Snackbar',
  EditProfileInterventionPrompt = 'Edit Profile Intervention Prompt',
  SchmoozedYouAutoOpen = 'Schmoozed You Auto Open',
  RejectedFaceBlocker = 'Pictures re-upload',
  CustomEvent = '',
  PreLoginLocationScreen = 'Pre-Login Location Screen',
  LocationBlocker = 'Location Blocker Screen',
  AppInfo = 'App Info',
  DeleteAccountPopUp = 'Delete Account Pop-Up',
  LocationOtherCityScreen = 'Location Other City Screen',
  DeleteAccountScreen = 'Delete Account Screen',
  DeleteFollowUpScreen = 'Delete Follow Up Screen',
  ResetAccountPopUp = 'Reset Account Pop-Up',
  FreshStartPopUp = 'Fresh Start Pop-Up',
  PauseAccountPopUp = 'Pause Account Pop-Up',
  PausePurchaseBlockerPopUp = 'Pause Purchase Blocker Pop-Up',
  InstagramFollowWidget = 'Instagram Follow Widget',
  ProfileInstagramWidget = 'Profile Instagram Widget',

  WeMetPrompt = 'We Met Prompt',
  WeMetLikeToSeeAgain = 'We Met = Like to see again Prompt',
  WeMetPauseAccount = 'We Met - Pause Account Prompt',
  WemetIfYouMeet = 'We Met - If you meet Prompt',
  AIChat = 'AI Chat',
  AIChatScreen = 'AI Chat Screen',
  AIBotV2 = 'AI Bot V2',
  AIGiftOption = 'AI Gift Option',
  AIGiftOptionBottomSheet = 'AI Gift Option Bottom Sheet',
  DatingCoachPopUp = 'Dating Coach Pop Up',
  CommunityChat = 'Community Chat',
  SwiggyCoupon = 'Swiggy Coupon',
  MemeOfficerDiscoveryCard = 'Meme Officer Discovery Card',
  BlindDateSurveyCard = 'Blind Date Survey Card',
  //Featured Creator
  MemeSource = 'Meme source',
  FeaturedCreatorBS = 'Featured Creator BS',
  //Promt Sheet
  PromptBottomSheet = 'Prompt Bottom Sheet',

  //Dating goals
  DatingGoals = 'Dating goals',
  MemePreferences = 'Meme preferences',
  TabBar = 'Tab Bar',
  MemeInsightProgressBar = 'Meme Insight Progress Bar',
  MemeInsightFTUE = 'Meme Insight FTUE',
  MemeInsightCard = 'Meme Insight Card',
  MemeInsightSnackbar = 'Meme Insight Snackbar',
  Preferences = 'Preferences',
  MemeInsightWidget = 'Meme insight widget',

  //FC Leaderboard
  FCMyMemes = 'FC my memes',
  FCHomeScreen = 'FC home screen',
  FCPopUp = 'FC pop-up',
  FCVictoryCard = 'FC victory card',

  //Match Feedback
  MatchFeedback = 'Match feedback',

  //Preview Screen
  Preview = 'Preview',

  // Pre-Login
  PreLogin = 'Pre-Login',

  freeComplimentCard = '1 free compliment added  Meme card',
  freeComplimentBS = '1 free compliment added  today BS',
  FreeComplimentNudge = 'Free Compliment nudge',

  //Behaviour score
  BehaviourScore = 'Behaviour score',
  BSTrigger = 'BS: trigger',
  IntroProfileRating = 'Intro: profile rating',
  MemeExhaustion = 'Meme Exhaustion',

  PopularProfile = 'Popular Profile V6',
  Get2xProfilesV2 = 'Get 2x profiles v2',
  MatchExhaustionCard = 'Match Exhaustion Card',

  //Shortcut
  Shortcut = 'Shortcut',
  MemeCard = 'Meme card',
  MemeFeed = 'Meme Feed',
  ShortcutScreen = 'Shortcut Screen',
  ShortcutOfferScreen = 'Shortcut Offer Screen',
  ShortcutTagModal = 'Shortcut Tag Modal',

  //Profile rec
  ProfileRec = 'Profile_rec',

  //genei
  CHAT_SCREEN = 'Chat Screen',
  CHATROOM_SELECTION_BS = 'Chatroom Selection BS',
  DATING_COACH_V2 = 'Dating Coach V2',
  DATING_COACH_TOOLTIP = 'Dating Coach Nudge',

  //Poke
  Poke = 'Poke',
  PokeNudge = 'Poke Nudge',

  //Re-match
  RematchPopup = 'Rematch Popup',

  //Profile Boost
  ProfileBoostPopUp = 'Profile Boost Popup',
  ProfileBoostActivated = 'Profile Boost Activated',
  ProfileBoostRelaunchPopup = 'Profile Boost Relaunch Popup',
  ProfileBoostWidget = 'Profile Boost Widget',

  //Renewal Offer
  RenewalOffer = 'Renewal Offer',

  //Rocket
  RocketPackage = 'Rocket Package',
  RocketPackageGuideModal = 'Rocket Package Guide Modal',
  //AI Photo Picker
  AIPhotoPicker = 'AI Photo Picker',
  LessPhotosNudge = 'Less Photos Nudge',
  AIPhotoPickerFeedback = 'AI Photo Picker Feedback',
  UploadSamplePhoto = 'Upload Sample Photo',
  SamplePhotoError = 'Sample Photo Error',
  ProfileRatingModal = 'Profile Rating Modal',
  PickingYourPhotos = 'Picking your Photos',
  SelectFromGallery = 'Select from Gallery',

  MemeScreen = 'Meme Screen',
  //widgets meme screen
  MemeScreenWidget = 'Meme Screen Widget',
  //temprory debugging events
  API_CALL = 'API CALL',
  MEMES_IN_CACHE = 'MEMES IN CACHE',
  MatchCard = 'Match Card',
  GratificationNudge = 'Gratification Nudge',
  KEYBOARD_VISIBILITY = 'keyboard visibility',

  //Drop Off Offer
  DropOffOffer = 'Drop Off Offer',
  DropOffOfferScreen = 'Drop Off Offer Screen ',
  AIBotLimitExhaustion = 'AI Bot Limit Exhaustion',

  AISearchScreen = 'AI Search Screen',
  AISearchResult = 'AI Search Result',
  NoSearchResultsBottomSheet = 'No Search Results Bottom Sheet',
  AISearchHistory = 'AI Search History',

  MatchPreferences = 'Match Preferences',

  MatchLocationIntroScreen = 'Match Location Intro Screen',
  ChangeMatchLocationBS = 'Change Match Location BS',

  MatchLocationConfirmationScreen = 'Match Location Confirmation Screen',
  MatchLocationConfirmationModal = 'Match Location Confirmation Modal',

  CurrentMatchLocationModal = 'Current Match Location Modal',

  SameMatchLocationModal = 'Same Match Location Modal',
  TravelPassExpirationPopup = 'Travel Pass Expiration Popup',
  ReligiousBeliefsBS = 'Religious Beliefs BS',
  EditProfileMore = 'Edit Profile - More',
  ReferralSuccessPopup = 'Referral Success Popup',

  //global ai search
  TopNavBar = 'Top Nav Bar',
  AISearchTab = 'AI Search Tab',
  UnreactedRevealedProfilesTooltip = 'Unreacted Revealed Profiles Tooltip',
  UnreactedRevealedProfiles = 'Unreacted Revealed Profiles',
  AutoRenewalPopup = 'Auto Renewal Popup',
  AutoRenewalNudge = 'Auto Renewal Nudge',
  IncognitoModePopup = 'Incognito Mode Popup',

  MyInterestsScreen = 'My Interests Screen',
  CustomInterestsBottomSheet = 'Custom Interests Bottom Sheet',
  ReferralNudge = 'Referral Nudge',
  SubscriptionTierNudge = 'Subscription Tier Nudge',
  UnlimitedLikesBS = 'Unlimited Likes BS',
  AdvancedFiltersScreen = 'Advanced Filters Screen',
  OnboardingDescribeMatch = 'Onboarding Describe Match',
  OnboardingTellMeAboutYou = 'Onboarding Tell me about you',
  MatchMakerCall = 'Match Maker - Call',
  MatchMakerProfiles = 'Match Maker - Profiles',
  MatchMakerIntroScreen = 'Match Maker Intro Screen',
  MatchMakerScreen = 'Match Maker Screen',
  MatchMakerResult = 'Match Maker Result',
  MatchMakerUnreactedRevealedProfiles = 'Match Maker Unreacted Revealed Profiles',
  MatchGuide = 'Match Guide',

  ChatroomV2 = 'Chatroom V2',
  MatchMakerWidget = 'Match Maker Widget',
  SchmoozedYou = 'Schmoozed You',
  MatchMakerChat = 'Match Maker - Chat',
  DEBUGGING_GENEI = 'Debugging genei',
  AISearchOptions = 'AI Search Options',
  InsightsScreen = 'Insights Screen',
  AISearchOptionsNudge = 'AI Search Options Nudge',
}
