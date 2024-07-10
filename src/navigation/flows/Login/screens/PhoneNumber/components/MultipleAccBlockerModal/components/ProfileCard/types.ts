import { ConnectedProfile } from '@api/v1/auth/types';

export type Props = {
  profile: ConnectedProfile;
  onPressLogin: () => void;
};
