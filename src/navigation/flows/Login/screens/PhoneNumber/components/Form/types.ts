import { ConnectedProfile } from '@api/v1/auth/types';

export interface Props {
  onSubmit?: (number: string) => void;
  navigateToConnectedAccounts: (
    data: ConnectedProfile[],
    providerMeta: string
  ) => void;
}
