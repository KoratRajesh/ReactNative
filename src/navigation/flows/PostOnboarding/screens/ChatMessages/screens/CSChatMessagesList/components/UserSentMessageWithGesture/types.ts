import type { UserSentMessage } from '@types';

interface Props {
  data: UserSentMessage;
  otherUserName: string;
  selfUserId: number;
}

export type { Props };
