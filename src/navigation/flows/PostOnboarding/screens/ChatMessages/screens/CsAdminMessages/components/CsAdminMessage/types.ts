import { CsNotifMessage } from '@types';

export type Props = {
  message: CsNotifMessage;
  onClickAppAction: (action: string) => void;
};
