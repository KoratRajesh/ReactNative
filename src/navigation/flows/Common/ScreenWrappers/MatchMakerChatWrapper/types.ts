export interface Props {
  flow: 'onboarding' | 'matchmaker_tab';
  type: 'about_me' | 'ideal_match';
  source:
    | 'Match Maker Intro'
    | 'Match Maker'
    | 'Match Maker Result'
    | 'Schmoozed You'
    | 'Match Maker Widget'
    | 'Onboarding';
  onSuccess?: (properties?: Record<string, unknown>) => void;
  onClose?: () => void;
}
