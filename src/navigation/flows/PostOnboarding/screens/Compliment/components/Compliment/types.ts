import { SectionType } from '@api/v1';

export type Props = {
  section: SectionType;
  onPressSend: (message: string) => void;
  showAICompliment: boolean;
  fromAICompliment: boolean;
  matchUserId: number;
};

export type FocusRef = {
  focusInput: () => void;
};
