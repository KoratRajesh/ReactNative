import { PrivacySettings } from '../MemeSourceSection/types';

export type Props = {
  privacySettings: PrivacySettings;
  setPrivacySettings: React.Dispatch<React.SetStateAction<PrivacySettings>>;
};
