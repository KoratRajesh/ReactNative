import type { DateStampMessage, Message, UserSentMessage } from '@types';

const getMessageType = (item: Message) => {
  if (item.type !== 'dateStamp' && item.isDeleted) {
    return 'deletedMessage';
  }

  return item.type;
};

const getCSMessageType = (item: UserSentMessage | DateStampMessage) => {
  if (item.type !== 'dateStamp' && item.isDeleted) {
    return 'deletedMessage';
  }

  return item.type;
};

export default getMessageType;
export { getCSMessageType };
