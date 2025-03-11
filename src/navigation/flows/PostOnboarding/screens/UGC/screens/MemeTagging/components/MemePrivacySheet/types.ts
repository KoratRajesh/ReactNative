import { PrivacySettings } from '../MemeSourceSection/types';

export type Props = {
  privacySettings: PrivacySettings;
  onChange: (id: number) => void;
  scope: 'global' | 'meme';
  toggleEnabled?: boolean;
  id?: number;
  showHowItWorks?: boolean;
  onTapHowItWorks?: () => void;
  onSave?: () => void;
};
