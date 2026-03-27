export interface VoiceInputWrapperProps {
  flow: 'onboarding' | 'profile';
  type: 'about_me' | 'ideal_match';
  onSuccess: (properties?: Record<string, unknown>) => void;
  onClose?: () => void;
  onTapToSpeak?: (properties?: Record<string, unknown>) => void;
  onMicrophoneAccess?: (granted: boolean) => void;
  onEndPress?: (properties?: Record<string, unknown>) => void;
  onStopContinueCall?: (properties?: Record<string, unknown>) => void;
  onPressStopCall?: (properties?: Record<string, unknown>) => void;
  onSelectLanguage?: () => void;
  onError?: (error: string) => void;
  isResume?: boolean;
  startAutomatically?: boolean;
  onIntroFinished?: () => void;
  onTalkToRiyaPress?: (properties?: Record<string, unknown>) => void;
  variant?: 'A' | 'B';
  onPressChat?: (properties?: Record<string, unknown>) => void;
}
