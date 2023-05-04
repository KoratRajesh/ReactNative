import type { ReactNode } from 'react';

import type { UserSentMessage } from '@types';

interface Props {
  children: ReactNode;
}

interface ReplyDetails {
  message: UserSentMessage;
  senderName: string;
}

type ReducerPayload =
  | { type: 'setReply'; message: UserSentMessage; senderName: string }
  | { type: 'clear' };

export type { Props, ReducerPayload, ReplyDetails };
