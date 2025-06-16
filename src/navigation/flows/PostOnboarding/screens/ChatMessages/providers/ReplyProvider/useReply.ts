import { Dispatch, useContext } from 'react';

import { ReplySetterContext, ReplyValueContext } from './ReplyProvider';

import type { ReducerPayload, ReplyDetails } from './types';

const useReplyDetails = () => {
  const replyDetails = useContext(ReplyValueContext);
  if (!replyDetails) {
    throw new Error(
      'useReplyDetails can only be used within a ReplyProvider sub-tree.'
    );
  }

  return replyDetails;
};

const useReplyDetailsDispatcher = () => {
  const dispatchReply = useContext(ReplySetterContext);
  if (!dispatchReply) {
    throw new Error(
      'useReplyDetailsDispatcher can only be used within a ReplyProvider sub-tree.'
    );
  }

  return dispatchReply;
};

const useReply = () => {
  const replyDetails = useContext(ReplyValueContext);

  const dispatchReply = useContext(ReplySetterContext);
  if (!dispatchReply) {
    throw new Error(
      'useReply can only be used within a ReplyProvider sub-tree.'
    );
  }

  return [replyDetails, dispatchReply] as [
    ReplyDetails,
    Dispatch<ReducerPayload>
  ];
};

export default useReply;
export { useReplyDetails, useReplyDetailsDispatcher };
