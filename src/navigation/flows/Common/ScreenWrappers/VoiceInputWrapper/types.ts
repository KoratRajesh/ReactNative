export interface VoiceInputWrapperProps {
  flow: 'onboarding' | 'profile';
  type: 'about_me' | 'ideal_match';
  onSuccess: () => void;
  onClose?: () => void;
  onTapToSpeak?: () => void;
  onMicrophoneAccess?: (granted: boolean) => void;
  onContinue?: () => void;
  onSelectLanguage?: () => void;
  onError?: (error: string) => void;
  isResume?: boolean;
  startAutomatically?: boolean;
}
