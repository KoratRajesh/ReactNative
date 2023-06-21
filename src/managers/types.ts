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
  MEME_SWIPE = 'Meme Swipe',
  LOGIN_SCREEN = 'Login Screen',
  OTP_SCREEN = 'OTP Screen',
  ONBOARDING_SCREEN = 'Onboarding Screen',
}
