import type { EmptyObject } from 'type-fest';

import type { ReducerPayload, ReplyDetails } from './types';

const reducer = (_, payload: ReducerPayload): ReplyDetails | EmptyObject => {
  switch (payload.type) {
    case 'setReply':
      return {
        message: payload.message,
        senderName: payload.senderName,
      };
    case 'clear':
      return {};
  }
};

export default reducer;
