export interface VoiceInputWrapperProps {
  flow: 'onboarding' | 'profile';
  type: 'match_maker' | 'yourself';
  onNavigateNext: () => void;
  onClose?: () => void;
}
