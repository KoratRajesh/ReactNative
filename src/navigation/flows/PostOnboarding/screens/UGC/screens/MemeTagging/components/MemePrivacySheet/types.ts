import { PrivacySettings } from '../MemeSourceSection/types';

export type Props = {
  privacySettings: PrivacySettings;
  onChange: (id: number) => void;
};
