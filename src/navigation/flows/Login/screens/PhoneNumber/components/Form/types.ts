import { ConnectedProfile } from '@api/v1/auth/types';

export interface Props {
  onSubmit?: (number: string) => void;
  number?: string;
  navigateToConnectedAccounts: (
    data: ConnectedProfile[],
    providermeta: string
  ) => void;
}
