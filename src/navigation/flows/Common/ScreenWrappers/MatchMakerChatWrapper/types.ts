export interface Props {
  flow: 'onboarding' | 'matchmaker_tab';
  type: 'about_me' | 'ideal_match';
  source:
    | 'Match Maker Intro'
    | 'Match Maker'
    | 'Match Maker Result'
    | 'Schmoozed You'
    | 'Match Maker Widget'
    | 'SY - Matchmaker - Empty State'
    | 'Meme Screen Nudge'
    | 'Onboarding';
  onSuccess?: (properties?: Record<string, unknown>) => void;
  onFirstMessage?: () => void;
  onError?: (error: string) => void;
  onEndPress?: (properties?: Record<string, unknown>) => void;
  onPressStopChat?: (properties?: Record<string, unknown>) => void;
  onStopContinueChat?: (properties?: Record<string, unknown>) => void;
}
