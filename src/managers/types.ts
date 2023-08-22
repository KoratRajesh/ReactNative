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
  properties?: Record<string, any>;
}

export interface AnalyticsUserProperties {
  name?: string;
  user_id: number;
}

export enum EventEnum {
  // app
  AppOpen = 'App Open',

  //chat
  Chatroom = 'Chatroom',

  // edit profile
  EditProfile = 'Edit Profile',
  EditProfileGender = 'Edit Profile - Gender',
  EditProfilePronouns = 'Edit Profile - Pronouns',
  EditProfilePictures = 'Edit Profile - Pictures',
  EditProfileWork = 'Edit Profile - Work',
  EditProfileCollege = 'Edit Profile - College',
  EditProfilePrompt = 'Edit Profile - Prompt',
  EditProfileBingelist = 'Edit Profile - Bingelist',
  EditProfilePlaylist = 'Edit Profile - Playlist',

  //login flow
  LoginScreen = 'Login Screen',
  OTPScreen = 'OTP Screen',
  Login = 'Login',

  // match rec
  MatchRecCard = 'Match Rec Card',
  MatchSuccessScreen = 'Match Success Screen',

  // onboarding
  OnboardingBasicDetails = 'Onboarding Basic Details',
  OnboardingProfession = 'Onboarding Work/Study',
  OnboardingPictures = 'Onboarding Pictures',
  OnboardingDatingPreferences = 'Onboarding Dating Preferences',
  OnboardingMemeVibe = 'OOnboarding Meme Vibe',

  //pre launch
  PreLaunch = 'Pre-Launch',

  //bookmark
  Bookmark = 'Bookmark',

  // ugc
  UGC = 'UGC',
  UGCPopUp = 'UGC Popup',
  UGCCreatorHandle = 'UGC creator handle',
  UGCExpanded = 'UGC Expanded',
  UGCDeletePopup = 'UGC Delete popup',
  UGCMemeTagScreen = 'UGC Meme Tag Screen',
  UGCRemovePopup = 'UGC Remove Popup',
  UGCMyMemeScreen = 'UGC My Meme Screen',
  FeedScreen = 'Feed Screen',
  UGCUploadErrorPopup = 'UGC Uplaod Error Popup',

  // profile

  MyProfileScreen = 'My Profile Screen',
  VerificationScreen = 'Verification Screen',
  VerificationFailedPrompt = 'Verification Failed Prompt',

  // Monetization
  SubscriptionCancelPopupReason = 'Other Reason of Subscription Cancellation Pop Up',
  SubscriptionCancelReasonScreen = 'Subscription Cancel Reason Screen',
  SubscriptionDetailsScreen = 'Subscription Details Screen',
  PremiumScreen = 'Premium Screen',
  PaymentFailedPopup = 'Payment Failed Popup',
  PaymentSuccessPopup = 'Payment Success Popup',
  PurchaseOptionsScreen = 'Purchase Options Screen',

  // Rizz center
  RizzCenter = 'Rizz Center',
}
