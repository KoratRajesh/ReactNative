export type ScrollToComponent =
  | 'povMemes'
  | 'photoDump'
  | 'prompts'
  | 'watchList'
  | 'memes'
  | 'artists';
export type Props = {
  section: ScrollToComponent;
  onPressSend: (message: string) => void;
};

export type FocusRef = {
  focusInput: () => void;
};
