import { PrivacySettings } from '../MemeSourceSection/types';

export type Props = {
  privacySettings: PrivacySettings;
  onChange: (id: number) => void;
  scope: 'global' | 'meme';
  id?: number;
};

export type OptionWithSwitchProps = {
  title: string;
  description: string;
  highlightedWords: string[];
  isEnabled: boolean;
  onChange: (isEnabled: boolean) => Promise<void>;
  icon: React.ReactNode;
};
