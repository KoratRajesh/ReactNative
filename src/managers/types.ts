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
  properties?: Record<string, string | number | boolean>;
}

export interface AnalyticsUserProperties {
  name?: string;
  user_id: number;
}

export enum EventEnum {
  Chatroom = 'Chatroom',
  EditProfile = 'Edit Profile',
  EditProfileGender = 'Edit Profile - Gender',
  EditProfilePronouns = 'Edit Profile - Pronouns',
  EditProfilePictures = 'Edit Profile - Pictures',
  EditProfileWork = 'Edit Profile - Work',
  EditProfileCollege = 'Edit Profile - College',
  EditProfilePrompt = 'Edit Profile - Prompt',
  EditProfileBingelist = 'Edit Profile - Bingelist',
  EditProfilePlaylist = 'Edit Profile - Playlist',
  LoginScreen = 'Login Screen',
  OTPScreen = 'OTP Screen',
  Login = 'Login',
  MatchRecCard = 'Match Rec Card',
  OnboardingBasicDetails = 'Onboarding Basic Details',
  OnboardingProfession = 'Onboarding Work/Study',
  OnboardingPictures = 'Onboarding Pictures',
  OnboardingDatingPreferences = 'Onboarding Dating Preferences',
  OnboardingMemeVibe = 'OOnboarding Meme Vibe',
  PreLaunch = 'Pre-Launch',
  Bookmark = 'Bookmark',
}
