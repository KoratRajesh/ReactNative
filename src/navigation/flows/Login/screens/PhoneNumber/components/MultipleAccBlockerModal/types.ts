import { ConnectedProfile } from '@api/v1/auth/types';

export type Props = {
  data: ConnectedProfile[];
  onClose: () => void;
  onSelectUser: (
    userLoginMethod: string,
    type: 'phone' | 'email' | 'unknown'
  ) => void;
};
