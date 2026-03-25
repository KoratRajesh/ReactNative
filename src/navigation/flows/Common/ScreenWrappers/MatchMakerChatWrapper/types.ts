export interface Props {
  type: 'about_me' | 'ideal_match';
  source: 'Match Maker Intro' | 'Match Maker' | 'Match Maker Result';
  onSuccess?: (properties?: Record<string, unknown>) => void;
  onClose?: () => void;
}
