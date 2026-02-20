export interface VoiceInputWrapperProps {
  flow: 'onboarding' | 'profile';
  type: 'about_me' | 'ideal_match';
  onNavigateNext: () => void;
  onClose?: () => void;
}
