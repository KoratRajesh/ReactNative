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
  LoginScreen = 'Login Screen',
  OTPScreen = 'OTP Screen',
  Login = 'Login',
  OnboardingBasicDetails = 'Onboarding Basic Details',
  OnboardingProfession = 'Onboarding Work/Study',
  OnboardingPictures = 'Onboarding Pictures',
  OnboardingDatingPreferences = 'Onboarding Dating Preferences',
  OnboardingMemeVibe = 'OOnboarding Meme Vibe',
}
