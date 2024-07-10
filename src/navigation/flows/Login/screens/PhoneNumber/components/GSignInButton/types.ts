import { ConnectedProfile } from '@api/v1/auth/types';

export type Props = {
  navigateToConnectedAccounts: (data: ConnectedProfile[]) => void;
};
